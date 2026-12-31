import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { askAboutReport, readReport } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const model = 'claude-haiku-5-5';
const pdfBase64 = (await readReport()).toString('base64');

await askAboutReport(model, async (question) => {
  const reply = await client.messages.create({
    model,
    max_tokens: 8192,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdfBase64 } },
          { type: 'text', text: question },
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
