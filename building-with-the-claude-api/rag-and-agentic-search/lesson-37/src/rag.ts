import { searchIndex } from './lexical-index.ts';

const DEFAULT_QUESTION = 'Where do I pick up packages?';
const MAX_CHUNKS = 2;

export const SYSTEM_PROMPT =
  'Answer the question using only the supplied handbook excerpts. Cite the supporting excerpt IDs in brackets. If the excerpts do not contain the answer, say the handbook does not provide enough information.';

export function retrieve() {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const { terms, hits } = searchIndex(question, MAX_CHUNKS);
  console.log(`Question: ${question}`);
  console.log(`Search terms: ${terms.join(', ') || '(none)'}`);
  console.log(`BM25 retrieved ${hits.length} chunks.`);
  for (const { id, score, text } of hits) console.log(`[${id}] BM25 ${score.toFixed(6)}\n${text}`);
  return { question, hits };
}

export async function runRag(generate: (prompt: string) => Promise<string>): Promise<void> {
  const { question, hits } = retrieve();
  if (hits.length === 0) {
    console.log('The handbook does not provide enough information.');
    return;
  }
  const context = hits.map(({ id, text }) => `[${id}]\n${text}`).join('\n\n');
  const prompt = `Handbook excerpts:\n${context}\n\nQuestion:\n${question}`;
  console.log(`\nAnswer: ${await generate(prompt)}`);
}
