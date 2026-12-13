import { rankHandbook, EMBEDDING_MODEL } from './embeddings.ts';

const DEFAULT_QUESTION = 'When does temporary wireless access run out?';
const MAX_CHUNKS = 2;

export const SYSTEM_PROMPT =
  'Answer the question using only the supplied handbook excerpts. Cite the supporting excerpt IDs in brackets. If the excerpts do not contain the answer, say the handbook does not provide enough information.';

export async function retrieve() {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const strategy = process.env.STRATEGY?.trim() || 'sections';
  const { queryVector, ranked } = await rankHandbook(question, strategy);
  console.log(`Question: ${question}`);
  console.log(`Embedding: ${EMBEDDING_MODEL} · ${queryVector.length} dimensions · strategy: ${strategy}`);
  return { question, queryVector, ranked };
}

export async function runRag(generate: (prompt: string) => Promise<string>): Promise<void> {
  const { question, ranked } = await retrieve();
  const context = ranked.slice(0, MAX_CHUNKS).map(({ id, text }) => `[${id}]\n${text}`).join('\n\n');
  console.log(`Retrieved up to ${MAX_CHUNKS} chunks:\n${context}`);
  const prompt = `Handbook excerpts:\n${context}\n\nQuestion:\n${question}`;
  console.log(`\nAnswer: ${await generate(prompt)}`);
}
