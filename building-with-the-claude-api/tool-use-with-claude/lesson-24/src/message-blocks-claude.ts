import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { assistantMessage, userMessage } from './conversation.ts';
import { TOOL_SCHEMAS } from './tools/index.ts';
import { runTool } from './tools/run-tool.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 16000;
const QUESTION = process.argv[2] ?? 'What is the exact time, formatted as HH:MM:SS?';

// The first half of the tool use flow from the course: send the question with the tool schemas,
// read the multi-block reply, keep all of it in the history and run the tool it asks for. Sending
// the result back to Claude is the next lesson.
const client = new Anthropic();
const messages: Anthropic.MessageParam[] = [userMessage(QUESTION)];

const response = await client.messages.create({
  model: MODEL,
  max_tokens: MAX_TOKENS,
  output_config: { effort: 'medium' },
  messages,
  tools: TOOL_SCHEMAS,
});

section(`1. Claude's reply to "${QUESTION}"`);
console.log(`stop_reason: ${response.stop_reason}`);
response.content.forEach((block, index) => console.log(`[${index}] ${describeBlock(block)}`));

messages.push(assistantMessage(response));
section('2. The conversation history, with every block of the reply');
console.log(JSON.stringify(messages, shortenLongStrings, 2));

section('3. The tool calls, run (the results go back to Claude in the next lesson)');
const toolCalls = response.content.filter((block) => block.type === 'tool_use');
if (toolCalls.length === 0) console.log('Claude answered without a tool.');
for (const toolCall of toolCalls) {
  console.log(`${toolCall.name}(${JSON.stringify(toolCall.input)})`);
  console.log(`  -> ${JSON.stringify(runTool(toolCall))}`);
}

function describeBlock(block: Anthropic.ContentBlock): string {
  switch (block.type) {
    case 'text':
      return `text: ${block.text}`;
    case 'thinking':
      return `thinking: ${block.thinking.length} characters, with a signature the API checks when the block is sent back`;
    case 'redacted_thinking':
      return 'redacted_thinking: encrypted reasoning, sent back as it is';
    case 'tool_use':
      return `tool_use: id ${block.id}, name ${block.name}, input ${JSON.stringify(block.input)}`;
    default:
      return block.type;
  }
}

function shortenLongStrings(_key: string, value: unknown): unknown {
  const MAX_LENGTH = 80;
  return typeof value === 'string' && value.length > MAX_LENGTH ? `${value.slice(0, MAX_LENGTH)}… (${value.length} characters)` : value;
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}
