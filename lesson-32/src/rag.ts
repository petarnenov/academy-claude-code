import { handbook } from './handbook.ts';

const DEFAULT_QUESTION = 'How long can I borrow a loaner laptop?';
const MAX_CHUNKS = 2;

export const SYSTEM_PROMPT =
  'Answer the question using only the supplied handbook excerpts. Cite the supporting excerpt IDs in brackets. If the excerpts do not contain the answer, say the handbook does not provide enough information.';

export function retrieve(question: string) {
  const words = new Set(question.toLowerCase().replaceAll(/wi[-\s]fi/g, 'wifi').match(/[a-z]+/g) ?? []);
  return handbook
    .map((chunk) => ({ chunk, score: chunk.keywords.filter((keyword) => words.has(keyword)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CHUNKS)
    .map(({ chunk }) => chunk);
}

export async function runRag(generate: (prompt: string) => Promise<string>): Promise<void> {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const chunks = retrieve(question);

  console.log(`Question: ${question}`);
  console.log(`Retrieved ${chunks.length} of ${handbook.length} handbook chunks`);
  if (chunks.length === 0) {
    console.log('The handbook does not provide enough information.');
    return;
  }

  for (const { id, title, text } of chunks) console.log(`[${id}] ${title}\n  ${text}`);
  const context = chunks.map(({ id, title, text }) => `[${id}] ${title}\n${text}`).join('\n\n');
  const prompt = `Handbook excerpts:\n${context}\n\nQuestion:\n${question}`;
  console.log(`\nAnswer: ${await generate(prompt)}`);
}
