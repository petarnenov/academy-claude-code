import dotenv from 'dotenv';
import { Ollama } from 'ollama';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'gpt-oss:120b';
const MAX_TOKENS = 500;

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});

const response = await client.chat({
  model: MODEL,
  messages: [{ role: 'user', content: 'Hello!' }],
  options: { num_predict: MAX_TOKENS },
});

console.log(response.message.content);
