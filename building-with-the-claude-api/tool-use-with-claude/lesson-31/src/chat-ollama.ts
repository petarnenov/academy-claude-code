import dotenv from 'dotenv';
import { Ollama, type Message } from 'ollama';
import { readTurns } from './read-turns.ts';
import { reminders } from './reminders.ts';
import { runOllamaConversation, type OllamaChat } from './run-conversation-ollama.ts';
import { TOOL_SCHEMAS } from './tools/index.ts';
import { toOllamaTool } from './tools/ollama-tool.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'gpt-oss:120b-cloud';

// The same chat with tools, with Ollama.
const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const tools = TOOL_SCHEMAS.map(toOllamaTool);
const chat: OllamaChat = async (messages) => (await client.chat({ model: MODEL, messages, tools })).message;

const observer = {
  onReply: ({ tool_calls = [] }: Message) => {
    for (const { function: fn } of tool_calls) console.log(`  → ${fn.name}(${JSON.stringify(fn.arguments)})`);
  },
  onToolResults: (results: Message[]) => {
    for (const { content } of results) console.log(`  ← ${content}`);
  },
};

let messages: Message[] = [];
for await (const turn of readTurns(process.argv.slice(2))) {
  const result = await runOllamaConversation(chat, [...messages, { role: 'user', content: turn }], observer);
  messages = result.messages;
  console.log(`${MODEL}: ${result.answer.content}\n`);
}

console.log(`${messages.length} messages in the history. Reminders set: ${reminders.length}`);
for (const { at, content } of reminders) console.log(`  ${at.toLocaleString()}: ${content}`);
