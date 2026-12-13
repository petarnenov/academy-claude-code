import { embed } from './embeddings.ts';
import { loadIndex, searchIndex } from './vector-index.ts';

const DEFAULT_QUESTION = 'When does temporary wireless access run out?';
const MAX_CHUNKS = 2;

export const SYSTEM_PROMPT =
  'Answer the question using only the supplied handbook excerpts. Cite the supporting excerpt IDs in brackets. If the excerpts do not contain the answer, say the handbook does not provide enough information.';

export async function retrieve() {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const index = loadIndex();
  const query = `Instruct: Retrieve office handbook passages that answer the question.\nQuery: ${question}`;
  const [queryVector] = await embed([query]);
  const hits = searchIndex(index, queryVector, MAX_CHUNKS);

  console.log(`Question: ${question}`);
  console.log(`Retrieved ${hits.length} of ${index.chunks.length} indexed chunks (${index.strategy}).`);
  for (const { id, similarity, distance, text } of hits) {
    console.log(`[${id}] similarity ${similarity.toFixed(4)} · distance ${distance.toFixed(4)}\n${text}`);
  }
  return { question, hits };
}

export async function runRag(generate: (prompt: string) => Promise<string>): Promise<void> {
  const { question, hits } = await retrieve();
  const context = hits.map(({ id, text }) => `[${id}]\n${text}`).join('\n\n');
  const prompt = `Handbook excerpts:\n${context}\n\nQuestion:\n${question}`;
  console.log(`\nAnswer: ${await generate(prompt)}`);
}
