import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { runRag, SYSTEM_PROMPT } from './rag.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

await runRag(async (prompt) => {
  const client = new Anthropic();
  const reply = await client.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });
  return reply.content.filter((block) => block.type === 'text').map((block) => block.text).join('\n');
});
