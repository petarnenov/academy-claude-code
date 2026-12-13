import { chunkHandbook } from './chunking.ts';
import { handbook } from './handbook.ts';

const DEFAULT_QUESTION = 'How long can I borrow a loaner laptop?';
const MAX_CHUNKS = 2;

export const SYSTEM_PROMPT =
  'Answer the question using only the supplied handbook excerpts. Cite the supporting excerpt IDs in brackets. If the excerpts do not contain the answer, say the handbook does not provide enough information.';

function words(text: string): Set<string> {
  return new Set(text.toLowerCase().replaceAll(/wi[-\s]fi/g, 'wifi').match(/[a-z]{4,}/g) ?? []);
}

function retrieve(question: string, chunks: ReturnType<typeof chunkHandbook>) {
  const query = words(question);
  return chunks
    .map((chunk) => ({ chunk, score: [...words(chunk.text)].filter((word) => query.has(word)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CHUNKS)
    .map(({ chunk }) => chunk);
}

export async function runRag(generate: (prompt: string) => Promise<string>): Promise<void> {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const strategy = process.env.STRATEGY?.trim() || 'sections';
  const chunks = chunkHandbook(handbook, strategy);
  const retrieved = retrieve(question, chunks);

  console.log(`Question: ${question}`);
  console.log(`Strategy: ${strategy}. Retrieved ${retrieved.length} of ${chunks.length} chunks.`);
  if (retrieved.length === 0) {
    console.log('The handbook does not provide enough information.');
    return;
  }

  const context = retrieved.map(({ id, text }) => `[${id}]\n${text}`).join('\n\n');
  console.log(context);
  const prompt = `Handbook excerpts:\n${context}\n\nQuestion:\n${question}`;
  console.log(`\nAnswer: ${await generate(prompt)}`);
}
