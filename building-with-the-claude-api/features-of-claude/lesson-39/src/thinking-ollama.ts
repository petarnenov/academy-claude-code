import dotenv from 'dotenv';
import { Ollama } from 'ollama';
import { compareThinking, SYSTEM_PROMPT } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const model = 'gpt-oss:120b-cloud';

await compareThinking(model, async (think, prompt) => {
  const reply = await client.chat({
    model,
    think,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
  });
  return {
    answer: reply.message.content,
    thinking: reply.message.thinking ?? '',
    outputTokens: reply.eval_count,
    stop: reply.done_reason,
  };
});
