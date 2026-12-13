import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { textFromMessage, userMessage } from './conversation.ts';
import { readTurns } from './read-turns.ts';
import { reminders } from './reminders.ts';
import { runConversation, type Chat } from './run-conversation.ts';
import { TOOL_SCHEMAS } from './tools/index.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 16000;

// A chat with tools. Each user turn runs the tool loop until Claude answers; the history carries
// over to the next turn, so Claude can ask a question and use the user's answer.
const client = new Anthropic();
// The course's chat function, now with tools and returning the whole message.
const chat: Chat = (messages) =>
  client.messages.create({ model: MODEL, max_tokens: MAX_TOKENS, output_config: { effort: 'medium' }, messages, tools: TOOL_SCHEMAS });

const observer = {
  onReply: (reply: Anthropic.Message) => {
    for (const block of reply.content) {
      if (block.type === 'tool_use') console.log(`  → ${block.name}(${JSON.stringify(block.input)})`);
    }
  },
  onToolResults: (results: Anthropic.ToolResultBlockParam[]) => {
    for (const { content, is_error } of results) console.log(`  ← ${is_error ? 'error: ' : ''}${content}`);
  },
};

let messages: Anthropic.MessageParam[] = [];
for await (const turn of readTurns(process.argv.slice(2))) {
  const result = await runConversation(chat, [...messages, userMessage(turn)], observer);
  messages = result.messages;
  console.log(`Claude: ${textFromMessage(result.answer)}\n`);
}

console.log(`${messages.length} messages in the history. Reminders set: ${reminders.length}`);
for (const { at, content } of reminders) console.log(`  ${at.toLocaleString()}: ${content}`);
