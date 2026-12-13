import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { saveArticleSchema, SaveArticleInput } from './article/save-article.ts';
import { userMessage } from './conversation.ts';
import { checkToolInput, streamToolInput, unfinishedToolInputReason, type ToolInputChunk } from './eager-tool-input.ts';
import { section } from './print.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 16000;
const QUESTION = process.argv[2] ?? 'Write an article about vector storage and save it.';

// The same request twice, streamed: first with the default, where the API checks each top-level
// key of the tool input before it sends it, then with fine-grained tool calling.
const MODES: { title: string; tool: Anthropic.Tool }[] = [
  { title: 'Default: the API sends each top-level key once it is complete and valid', tool: saveArticleSchema },
  { title: 'Fine-grained: eager_input_streaming sends the chunks as Claude writes them', tool: { ...saveArticleSchema, eager_input_streaming: true } },
];

const client = new Anthropic();

for (const { title, tool } of MODES) {
  section(title);
  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    output_config: { effort: 'low' },
    messages: [userMessage(QUESTION)],
    tools: [tool],
  });
  const reply = await streamToolInput(stream);
  printChunks(reply.chunks);
  if (!reply.ok) {
    console.log(`The tool input is not valid JSON, so the tool does not run: ${reply.error}`);
    continue;
  }
  printToolInput(reply.message);
}

function printChunks(chunks: ToolInputChunk[]): void {
  for (const { elapsedMs, partialJson } of chunks) console.log(`${String(elapsedMs).padStart(6)} ms  ${JSON.stringify(partialJson)}`);
  const [first, last] = [chunks[0], chunks.at(-1)];
  if (first && last) {
    console.log(`${chunks.length} chunks, the first at ${first.elapsedMs} ms, the last at ${last.elapsedMs} ms`);
  }
}

function printToolInput(message: Anthropic.Message): void {
  const toolUse = message.content.find((block) => block.type === 'tool_use');
  if (!toolUse) {
    console.log(`Claude did not call the tool (stop_reason: ${message.stop_reason}).`);
    return;
  }
  const unfinished = unfinishedToolInputReason(message);
  if (unfinished) {
    console.log(`Not running ${toolUse.name}: ${unfinished}.`);
    return;
  }
  const checked = checkToolInput(SaveArticleInput, toolUse.input);
  if (!checked.ok) {
    console.log(`Not running ${toolUse.name}, the input does not match its schema:\n${checked.error}`);
    return;
  }
  const { abstract, meta } = checked.input;
  console.log(`Valid input: an abstract of ${abstract.split(/\s+/).length} words (Claude counted ${meta.word_count}), review: ${meta.review}`);
}
