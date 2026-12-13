import { embed } from './embeddings.ts';
import { fuseRanks } from './fusion.ts';
import { searchIndexes } from './search-indexes.ts';

const DEFAULT_QUESTION = 'Where do I pick up packages?';
const CANDIDATES_PER_INDEX = 3;
const MAX_CHUNKS = 2;

export const SYSTEM_PROMPT =
  'Answer the question using only the supplied handbook excerpts. Cite the supporting excerpt IDs in brackets. If the excerpts do not contain the answer, say the handbook does not provide enough information.';

export async function retrieve() {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const query = `Instruct: Retrieve office handbook passages that answer the question.\nQuery: ${question}`;
  const [queryVector] = await embed([query]);
  const { terms, lexical, semantic } = searchIndexes(question, queryVector, CANDIDATES_PER_INDEX);
  const hits = fuseRanks([lexical, semantic]).slice(0, MAX_CHUNKS);

  console.log(`Question: ${question}`);
  console.log(`BM25 terms: ${terms.join(', ') || '(none)'}`);
  console.log(`BM25 ranks: ${lexical.map(({ id }) => id).join(', ') || '(no matches)'}`);
  console.log(`Vector ranks: ${semantic.map(({ id }) => id).join(', ')}`);
  console.log('Fused excerpts:');
  for (const { id, score, text } of hits) console.log(`[${id}] RRF ${score.toFixed(4)}\n${text}`);
  return { question, hits };
}

export async function runRag(generate: (prompt: string) => Promise<string>): Promise<void> {
  const { question, hits } = await retrieve();
  const context = hits.map(({ id, text }) => `[${id}]\n${text}`).join('\n\n');
  const prompt = `Handbook excerpts:\n${context}\n\nQuestion:\n${question}`;
  console.log(`\nAnswer: ${await generate(prompt)}`);
}
