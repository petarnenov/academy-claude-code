import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { compareThinking, SYSTEM_PROMPT } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const model = 'claude-haiku-5-5';

await compareThinking(model, async (effort, prompt) => {
  const reply = await client.messages.create({
    model,
    max_tokens: 8192,
    thinking: { type: 'adaptive', display: 'summarized' },
    output_config: { effort },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });
  return {
    answer: reply.content.filter((block) => block.type === 'text').map((block) => block.text).join('\n'),
    thinking: reply.content.filter((block) => block.type === 'thinking').map((block) => block.thinking).join(''),
    outputTokens: reply.usage.output_tokens,
    stop: reply.stop_reason,
  };
});
