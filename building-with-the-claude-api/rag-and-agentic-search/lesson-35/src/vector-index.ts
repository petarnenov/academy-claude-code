import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { cosineSimilarity, EMBEDDING_MODEL } from './embeddings.ts';

const indexPath = new URL('../handbook-index.json', import.meta.url);

type IndexedChunk = {
  id: string;
  text: string;
  vector: number[];
};

export type VectorIndex = {
  model: string;
  strategy: string;
  chunks: IndexedChunk[];
};

export function saveIndex(index: VectorIndex): void {
  const temporary = new URL(`../handbook-index.${randomUUID()}.tmp`, import.meta.url);
  try {
    writeFileSync(temporary, JSON.stringify(index));
    renameSync(temporary, indexPath);
  } finally {
    rmSync(temporary, { force: true });
  }
}

export function loadIndex(): VectorIndex {
  let contents: string;
  try {
    contents = readFileSync(indexPath, 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new Error('No handbook index found. Run make index from the lesson directory.');
    }
    throw error;
  }

  const index = JSON.parse(contents) as VectorIndex;
  if (index.model !== EMBEDDING_MODEL) {
    throw new Error(`Expected an index for ${EMBEDDING_MODEL}. Rebuild it with make index.`);
  }
  return index;
}

export function searchIndex(index: VectorIndex, queryVector: number[], limit: number) {
  return index.chunks
    .map(({ id, text, vector }) => {
      const similarity = cosineSimilarity(queryVector, vector);
      return { id, text, similarity, distance: 1 - similarity };
    })
    .sort((left, right) => left.distance - right.distance)
    .slice(0, limit);
}
