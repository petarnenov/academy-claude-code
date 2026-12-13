import dotenv from 'dotenv';
import { Ollama, type Message } from 'ollama';
import { z } from 'zod';
import { runOllamaConversation } from './run-conversation-ollama.ts';
import { setupTextEditDemo, WORKSPACE_PROMPT } from './text-edit-demo.ts';
import { toOllamaTool } from './tools/ollama-tool.ts';
import { editorInput, runTextEditor } from './tools/text-editor.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'gpt-oss:120b-cloud';
const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const descriptions = {
  view: 'List /workspace or read a file with numbered lines. Optional view_range is an inclusive pair of 1-based line numbers. Use -1 for the end of the file.',
  create: 'Create a new file under /workspace with file_text.',
  str_replace: 'Replace one exact occurrence of old_str with new_str in an existing file.',
  insert: 'Insert insert_text after insert_line in an existing file. Use 0 to prepend.',
};
const tools = editorInput.options.map((schema) => {
  const { command, ...fields } = schema.shape;
  const name = command.value;
  const input_schema = { ...z.toJSONSchema(z.strictObject(fields)), type: 'object' as const };
  return toOllamaTool({ name, description: descriptions[name], input_schema });
});

const { directory, question } = setupTextEditDemo(process.argv[2]);
const messages: Message[] = [
  { role: 'system', content: WORKSPACE_PROMPT },
  { role: 'user', content: question },
];
const { answer } = await runOllamaConversation(
  async (messages) => (await client.chat({ model: MODEL, messages, tools })).message,
  messages,
  {
    onReply({ tool_calls = [] }) {
      for (const { function: fn } of tool_calls) console.log(`  → ${fn.name}(${JSON.stringify(fn.arguments)})`);
    },
    onToolResults(results) {
      for (const { content } of results) console.log(`  ← ${content}`);
    },
  },
  ({ id, name, input }) => runTextEditor(directory, { id, input: { ...(input as object), command: name } }),
);
console.log(`${MODEL}: ${answer.content}`);
