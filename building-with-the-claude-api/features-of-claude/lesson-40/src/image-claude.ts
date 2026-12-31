import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { compareImagePrompts } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const model = 'claude-haiku-5-5';

await compareImagePrompts(model, async (imageBase64, prompt) => {
  const reply = await client.messages.create({
    model,
    max_tokens: 8192,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/png', data: imageBase64 } },
          { type: 'text', text: prompt },
        ],
      },
    ],
  });
  return {
    answer: reply.content.filter((block) => block.type === 'text').map((block) => block.text).join('\n'),
    inputTokens: reply.usage.input_tokens,
    outputTokens: reply.usage.output_tokens,
    stop: reply.stop_reason,
  };
});
