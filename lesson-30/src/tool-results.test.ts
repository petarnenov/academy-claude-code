import type Anthropic from '@anthropic-ai/sdk';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toolResultsMessage } from './conversation.ts';
import { toOllamaToolMessage } from './tools/ollama-tool.ts';
import { runToolCalls } from './tools/run-tool.ts';

const reply = {
  content: [
    { type: 'thinking', thinking: '', signature: 'sig' },
    { type: 'text', text: 'Let me work that out.', citations: null },
    { type: 'tool_use', id: 'toolu_a', name: 'add_duration_to_datetime', input: { datetime: '2026-02-28', duration: 1000, unit: 'days' } },
    { type: 'tool_use', id: 'toolu_b', name: 'add_duration_to_datetime', input: { datetime: '2026-02-28', duration: 1.5, unit: 'days' } },
  ],
} as Pick<Anthropic.Message, 'content'>;

test('runToolCalls answers every tool_use block, in order and matched by id, failed calls included', () => {
  const [first, second, ...rest] = runToolCalls(reply);
  assert.deepEqual(first, { type: 'tool_result', tool_use_id: 'toolu_a', content: '2028-11-24 00:00:00' });
  assert.equal(second?.tool_use_id, 'toolu_b');
  assert.equal(second?.is_error, true);
  assert.deepEqual(rest, []);
});

test('runToolCalls returns nothing for a reply without tool calls', () => {
  assert.deepEqual(runToolCalls({ content: [{ type: 'text', text: 'Hi', citations: null }] } as Pick<Anthropic.Message, 'content'>), []);
});

test('toolResultsMessage sends the results in a user message', () => {
  const results = runToolCalls(reply);
  assert.deepEqual(toolResultsMessage(results), { role: 'user', content: results });
});

test('toOllamaToolMessage sends a result as a tool message and marks an error in its text', () => {
  assert.deepEqual(toOllamaToolMessage('get_current_datetime', { type: 'tool_result', tool_use_id: 'call_1', content: '17:05' }), {
    role: 'tool',
    tool_name: 'get_current_datetime',
    content: '17:05',
  });
  const error = toOllamaToolMessage('set_reminder', { type: 'tool_result', tool_use_id: 'call_2', content: 'timestamp must be in the future', is_error: true });
  assert.equal(error.content, 'Error: timestamp must be in the future');
});
