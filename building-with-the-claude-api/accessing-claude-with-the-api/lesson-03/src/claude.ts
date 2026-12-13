import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 500;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const message = await client.messages.create({
  model: MODEL,
  max_tokens: MAX_TOKENS,
  messages: [{ role: 'user', content: 'Hello, Claude!' }],
});

console.log(message.content);
