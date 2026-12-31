import dotenv from 'dotenv';
import { type Message, Ollama, type Tool } from 'ollama';
import { MAX_MODEL_REQUESTS, runPromptCommand } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const model = 'gpt-oss:120b';

await runPromptCommand(model, async ({ messages, tools, callTool }) => {
  const history: Message[] = [...messages];
  const ollamaTools = tools.map(({ name, description, inputSchema }) => ({
    type: 'function',
    function: { name, description, parameters: inputSchema as Tool['function']['parameters'] },
  }));
  for (let request = 0; request < MAX_MODEL_REQUESTS; request++) {
    const { message } = await client.chat({ model, messages: history, tools: ollamaTools });
    history.push(message);
    if (!message.tool_calls?.length) return message.content;
    for (const { function: call } of message.tool_calls) {
      const { text } = await callTool(call.name, call.arguments);
      history.push({ role: 'tool', tool_name: call.name, content: text });
    }
  }
  throw new Error(`No final answer after ${MAX_MODEL_REQUESTS} requests`);
});
