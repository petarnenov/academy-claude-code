import { Ollama } from 'ollama';
import { chunkHandbook } from './chunking.ts';
import { handbook } from './handbook.ts';

const LOCAL_OLLAMA = 'http://localhost:11434';
export const EMBEDDING_MODEL = 'qwen3-embedding:0.6b';

export function cosineSimilarity(left: readonly number[], right: readonly number[]): number {
  if (left.length !== right.length) throw new Error('Vectors must have the same number of dimensions.');
  let dot = 0;
  let leftSquared = 0;
  let rightSquared = 0;
  for (const [index, value] of left.entries()) {
    const other = right[index];
    dot += value * other;
    leftSquared += value * value;
    rightSquared += other * other;
  }
  const norms = Math.sqrt(leftSquared) * Math.sqrt(rightSquared);
  if (!Number.isFinite(norms) || norms === 0) throw new Error('Expected finite, non-zero embedding vectors.');
  return dot / norms;
}

export async function rankHandbook(question: string, strategy: string) {
  const chunks = chunkHandbook(handbook, strategy);
  const query = `Instruct: Retrieve office handbook passages that answer the question.\nQuery: ${question}`;
  const client = new Ollama({ host: LOCAL_OLLAMA });
  let vectors: number[][];
  try {
    const response = await client.embed({
      model: EMBEDDING_MODEL,
      input: [query, ...chunks.map(({ text }) => text)],
      truncate: false,
    });
    vectors = response.embeddings;
  } catch (error) {
    throw new Error(`Could not embed with ${EMBEDDING_MODEL} at ${LOCAL_OLLAMA}.`, { cause: error });
  }
  if (vectors.length !== chunks.length + 1) throw new Error('Expected one embedding per input text.');

  const [queryVector, ...chunkVectors] = vectors;
  const ranked = chunks.map((chunk, index) => ({
    ...chunk,
    score: cosineSimilarity(queryVector, chunkVectors[index]),
  })).sort((left, right) => right.score - left.score);
  return { queryVector, ranked };
}
