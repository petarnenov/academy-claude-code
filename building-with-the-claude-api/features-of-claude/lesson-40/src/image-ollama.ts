import dotenv from 'dotenv';
import { Ollama } from 'ollama';
import { compareImagePrompts } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const model = 'gemma4:31b';

await compareImagePrompts(model, async (imageBase64, prompt) => {
  const reply = await client.chat({
    model,
    messages: [{ role: 'user', content: prompt, images: [imageBase64] }],
  });
  return {
    answer: reply.message.content,
    inputTokens: reply.prompt_eval_count,
    outputTokens: reply.eval_count,
    stop: reply.done_reason,
  };
});
