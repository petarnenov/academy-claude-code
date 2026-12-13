import dotenv from 'dotenv';
import { Ollama, type Message } from 'ollama';
import { printJson, section } from './print.ts';
import { TOOL_SCHEMAS } from './tools/index.ts';
import { toOllamaTool, toOllamaToolMessage } from './tools/ollama-tool.ts';
import { runTool } from './tools/run-tool.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'gpt-oss:120b-cloud';
const QUESTION = process.argv[2] ?? 'What is the exact time, formatted as HH:MM:SS?';

// The same flow with Ollama: the tool results go back as one `tool` message per call.
const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const messages: Message[] = [{ role: 'user', content: QUESTION }];
const tools = TOOL_SCHEMAS.map(toOllamaTool);
const ask = async () => (await client.chat({ model: MODEL, messages, tools })).message;

const toolRequest = await ask();
section(`1. ${MODEL} asks for tools: "${QUESTION}"`);
printReply(toolRequest);
messages.push(toolRequest);

const toolCalls = toolRequest.tool_calls ?? [];
if (toolCalls.length === 0) {
  console.log('\nThe model answered without a tool.');
} else {
  const toolMessages = toolCalls.map((toolCall, index) => {
    const { name, arguments: input } = toolCall.function;
    // Ollama Cloud sends an id, but the ollama package's ToolCall type does not declare it yet.
    const id = (toolCall as { id?: string }).id ?? `call_${index}`;
    return toOllamaToolMessage(name, runTool({ id, name, input }));
  });
  section('2. The tool results, one tool message per call, matched by tool name');
  printJson(toolMessages);
  messages.push(...toolMessages);

  const answer = await ask();
  section('3. The answer, from the whole history and the tool results');
  printReply(answer);
  messages.push(answer);
  if (answer.tool_calls?.length) {
    console.log('\nThe model needs more tools before it can answer: running them in a loop is the next lesson.');
  }
}

section(`4. The conversation history: ${messages.length} messages`);
printJson(messages);

function printReply({ content, tool_calls = [] }: Message): void {
  if (content) console.log(`content: ${content}`);
  for (const { function: fn } of tool_calls) console.log(`tool_call: ${fn.name}(${JSON.stringify(fn.arguments)})`);
}
