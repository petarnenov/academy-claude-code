import dotenv from 'dotenv';
import { Ollama, type Message } from 'ollama';
import { TOOL_SCHEMAS } from './tools/index.ts';
import { toOllamaTool } from './tools/ollama-tool.ts';
import { runTool } from './tools/run-tool.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'gpt-oss:120b-cloud';
const QUESTION = process.argv[2] ?? 'What is the exact time, formatted as HH:MM:SS?';

// The same first half of the tool use flow with Ollama. Ollama has no content blocks: the reply is
// one message with text in `content`, reasoning in `thinking` and the tool calls in `tool_calls`.
const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const messages: Message[] = [{ role: 'user', content: QUESTION }];

const { message, done_reason } = await client.chat({ model: MODEL, messages, tools: TOOL_SCHEMAS.map(toOllamaTool) });

section(`1. ${MODEL}'s reply to "${QUESTION}"`);
console.log(`done_reason: ${done_reason}`);
console.log(`content: ${JSON.stringify(message.content)}`);
console.log(`thinking: ${message.thinking?.length ?? 0} characters`);
console.log(`tool_calls: ${JSON.stringify(message.tool_calls ?? [])}`);

messages.push(message);
section('2. The conversation history, with the whole reply message');
console.log(JSON.stringify(messages, shortenLongStrings, 2));

section('3. The tool calls, run (the results go back to the model in the next lesson)');
const toolCalls = message.tool_calls ?? [];
if (toolCalls.length === 0) console.log('The model answered without a tool.');
toolCalls.forEach((toolCall, index) => {
  const { name, arguments: input } = toolCall.function;
  // Ollama Cloud sends an id, but the ollama package's ToolCall type does not declare it yet.
  const id = (toolCall as { id?: string }).id ?? `call_${index}`;
  console.log(`${name}(${JSON.stringify(input)})`);
  console.log(`  -> ${JSON.stringify(runTool({ id, name, input }))}`);
});

function shortenLongStrings(_key: string, value: unknown): unknown {
  const MAX_LENGTH = 80;
  return typeof value === 'string' && value.length > MAX_LENGTH ? `${value.slice(0, MAX_LENGTH)}… (${value.length} characters)` : value;
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}
