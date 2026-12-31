import dotenv from 'dotenv';
import { Ollama } from 'ollama';
import { askAboutReport, readReport } from './demo.ts';
import { readPdfPages } from './pdf-pages.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const model = 'gemma4:31b';
const pages = await readPdfPages(await readReport());
const documentText = pages.map((page, index) => `[Page ${index + 1}]\n${page.text}`).join('\n\n');

await askAboutReport(model, async (question) => {
  const reply = await client.chat({
    model,
    messages: [
      {
        role: 'user',
        content: `The attached images show the pages of a PDF in order. This is the text extracted from them:\n\n${documentText}\n\nQuestion:\n${question}`,
        images: pages.map((page) => page.imageBase64),
      },
    ],
  });
  return {
    answer: reply.message.content,
    inputTokens: reply.prompt_eval_count,
    outputTokens: reply.eval_count,
    stop: reply.done_reason,
  };
});
