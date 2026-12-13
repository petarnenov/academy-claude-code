import dotenv from 'dotenv';
import { Ollama } from 'ollama';
import { SaveArticleInput, saveArticleSchema } from './article/save-article.ts';
import { checkToolInput } from './eager-tool-input.ts';
import { section } from './print.ts';
import { toOllamaTool } from './tools/ollama-tool.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'gpt-oss:120b-cloud';
const QUESTION = process.argv[2] ?? 'Write an article about vector storage and save it.';

// Ollama streams text and thinking, but has no partial tool input: a tool call arrives in one
// chunk with its arguments already parsed, so there is nothing like eager_input_streaming to turn on.
const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});

section(`Streaming a tool call with ${MODEL}`);
const start = performance.now();
const stream = await client.chat({ model: MODEL, messages: [{ role: 'user', content: QUESTION }], tools: [toOllamaTool(saveArticleSchema)], stream: true });
let chunkCount = 0;
for await (const { message } of stream) {
  chunkCount++;
  for (const { function: fn } of message.tool_calls ?? []) {
    const elapsedMs = Math.round(performance.now() - start);
    console.log(`${String(elapsedMs).padStart(6)} ms  chunk ${chunkCount}: ${fn.name}(${JSON.stringify(fn.arguments)})`);
    // Ollama has no strict tool use either, so the arguments still need the schema check.
    const checked = checkToolInput(SaveArticleInput, fn.arguments);
    console.log(checked.ok ? 'The arguments match the schema.' : `The arguments do not match the schema:\n${checked.error}`);
  }
}
console.log(`${chunkCount} chunks in all; the tool call came whole in one of them.`);
