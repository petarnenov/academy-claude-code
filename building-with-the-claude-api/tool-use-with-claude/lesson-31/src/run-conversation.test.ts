import type Anthropic from '@anthropic-ai/sdk';
import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import type { Message } from 'ollama';
import { textFromMessage, userMessage } from './conversation.ts';
import { reminders } from './reminders.ts';
import { MAX_TOOL_ROUNDS, runConversation, type Chat } from './run-conversation.ts';
import { runOllamaConversation, type OllamaChat } from './run-conversation-ollama.ts';

const toolCall = (id: string, name: string, input: object) =>
  ({ stop_reason: 'tool_use', content: [{ type: 'tool_use', id, name, input }] }) as unknown as Anthropic.Message;
const answer = (text: string) => ({ stop_reason: 'end_turn', content: [{ type: 'text', text, citations: null }] }) as unknown as Anthropic.Message;

// A fake Claude that gives the scripted replies in order and records what it was sent.
function scriptedChat(replies: Anthropic.Message[]) {
  const requests: Anthropic.MessageParam[][] = [];
  const chat: Chat = async (messages) => {
    requests.push([...messages]);
    const reply = replies.shift();
    if (!reply) throw new Error('no more scripted replies');
    return reply;
  };
  return { chat, requests };
}

beforeEach(() => {
  reminders.length = 0;
});

describe('runConversation', () => {
  test('runs tools in sequence until Claude answers', async () => {
    const { chat, requests } = scriptedChat([
      toolCall('toolu_1', 'get_current_datetime', { date_format: 'YYYY-MM-DD' }),
      toolCall('toolu_2', 'add_duration_to_datetime', { datetime: '2026-02-28', duration: 1000, unit: 'days' }),
      answer('It is 2028-11-24.'),
    ]);
    const question = userMessage('What day is 1000 days after 2026-02-28?');

    const { messages, answer: reply } = await runConversation(chat, [question]);

    assert.equal(textFromMessage(reply), 'It is 2028-11-24.');
    assert.deepEqual(messages.map(({ role }) => role), ['user', 'assistant', 'user', 'assistant', 'user', 'assistant']);
    assert.deepEqual(messages[4]?.content, [{ type: 'tool_result', tool_use_id: 'toolu_2', content: '2028-11-24 00:00:00' }]);
    assert.equal(requests.length, 3);
    assert.equal(requests[2]?.length, 5, 'each request sends the whole history');
  });

  test('returns a new history and leaves the one it was given unchanged', async () => {
    const { chat } = scriptedChat([answer('Hello!')]);
    const history = [userMessage('Hi')];
    const { messages } = await runConversation(chat, history);
    assert.equal(history.length, 1);
    assert.equal(messages.length, 2);
  });

  test('resumes a paused server tool turn by replaying the assistant content', async () => {
    const paused = { ...answer('Searching.'), stop_reason: 'pause_turn' as const };
    const { chat, requests } = scriptedChat([paused, answer('Found a source.')]);

    const { answer: reply } = await runConversation(chat, [userMessage('Search the web')]);

    assert.deepEqual(requests[1]?.[1], { role: 'assistant', content: paused.content });
    assert.equal(requests[1]?.length, 2);
    assert.equal(textFromMessage(reply), 'Found a source.');
  });

  test('stops a model that keeps calling tools', async () => {
    const { chat } = scriptedChat(Array.from({ length: MAX_TOOL_ROUNDS + 1 }, (_, i) => toolCall(`toolu_${i}`, 'get_current_datetime', {})));
    await assert.rejects(runConversation(chat, [userMessage('Loop')]), /did not finish after 10 rounds/);
  });
});

test('textFromMessage joins the text blocks and skips the others', () => {
  const content = [
    { type: 'thinking', thinking: '', signature: 'sig' },
    { type: 'text', text: 'First.', citations: null },
    { type: 'tool_use', id: 'toolu_1', name: 'get_current_datetime', input: {} },
    { type: 'text', text: 'Second.', citations: null },
  ] as Anthropic.ContentBlock[];
  assert.equal(textFromMessage({ content }), 'First.\nSecond.');
});

test('runOllamaConversation runs tools until a reply has no tool calls', async () => {
  const replies: Message[] = [
    { role: 'assistant', content: '', tool_calls: [{ function: { name: 'set_reminder', arguments: { content: 'Call mom', timestamp: '2099-01-01 09:00' } } }] },
    { role: 'assistant', content: 'Done.' },
  ];
  const chat: OllamaChat = async () => replies.shift() as Message;
  const { messages, answer: reply } = await runOllamaConversation(chat, [{ role: 'user', content: 'Remind me' }]);
  assert.equal(reply.content, 'Done.');
  assert.deepEqual(messages[2], { role: 'tool', tool_name: 'set_reminder', content: 'Reminder set for 2099-01-01 09:00:00: Call mom' });
  assert.equal(reminders.length, 1);
});

test('runOllamaConversation sends an awaited web search result before asking for the answer', async () => {
  const request: Message = { role: 'user', content: 'Search for Node.js releases' };
  const search: Message = {
    role: 'assistant',
    content: '',
    tool_calls: [{ function: { name: 'web_search', arguments: { query: 'Node.js releases' } } }],
  };
  const chat: OllamaChat = async (messages) => {
    if (messages.length === 1) return search;
    assert.deepEqual(messages[2], {
      role: 'tool', tool_name: 'web_search', content: 'https://nodejs.org/',
    });
    return { role: 'assistant', content: 'Found a source.' };
  };

  const result = await runOllamaConversation(chat, [request], {}, async ({ id, name, input }) => {
    assert.equal(name, 'web_search');
    assert.deepEqual(input, { query: 'Node.js releases' });
    return { type: 'tool_result', tool_use_id: id, content: 'https://nodejs.org/' };
  });

  assert.equal(result.answer.content, 'Found a source.');
});
