import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { assistantMessage, toolResultsMessage, userMessage } from './conversation.ts';
import { printJson, section } from './print.ts';
import { TOOL_SCHEMAS } from './tools/index.ts';
import { runToolCalls } from './tools/run-tool.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 16000;
const QUESTION = process.argv[2] ?? 'What is the exact time, formatted as HH:MM:SS?';

// The whole tool use flow from the course, once: the question, Claude's tool calls, the tool
// results sent back, and Claude's answer. A question that needs another round of tools after the
// results is the next lesson.
const client = new Anthropic();
const messages: Anthropic.MessageParam[] = [userMessage(QUESTION)];

// Every request sends the tool schemas, the follow-up too: Claude needs them to read the tool_use
// and tool_result blocks in the history.
const ask = () =>
  client.messages.create({ model: MODEL, max_tokens: MAX_TOKENS, output_config: { effort: 'medium' }, messages, tools: TOOL_SCHEMAS });

const toolRequest = await ask();
section(`1. Claude asks for tools: "${QUESTION}"`);
printReply(toolRequest);
messages.push(assistantMessage(toolRequest));

const results = runToolCalls(toolRequest);
if (results.length === 0) {
  console.log('\nClaude answered without a tool.');
} else {
  section('2. The tool results, one per tool_use block, matched by id');
  printJson(results);
  messages.push(toolResultsMessage(results));

  const answer = await ask();
  section('3. Claude\'s answer, from the whole history and the tool results');
  printReply(answer);
  messages.push(assistantMessage(answer));
  if (answer.stop_reason === 'tool_use') {
    console.log('\nClaude needs more tools before it can answer: running them in a loop is the next lesson.');
  }
}

section(`4. The conversation history: ${messages.length} messages`);
printJson(messages);

function printReply({ stop_reason, content }: Anthropic.Message): void {
  console.log(`stop_reason: ${stop_reason}`);
  for (const block of content) {
    if (block.type === 'text') console.log(`text: ${block.text}`);
    else if (block.type === 'tool_use') console.log(`tool_use ${block.id}: ${block.name}(${JSON.stringify(block.input)})`);
    else console.log(block.type);
  }
}
