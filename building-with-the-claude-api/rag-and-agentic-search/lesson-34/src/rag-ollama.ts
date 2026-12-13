import dotenv from 'dotenv';
import { Ollama } from 'ollama';
import { runRag, SYSTEM_PROMPT } from './rag.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

await runRag(async (prompt) => {
  const client = new Ollama({
    host: 'https://ollama.com',
    headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
  });
  const { message } = await client.chat({
    model: 'gpt-oss:120b-cloud',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
  });
  return message.content;
});
