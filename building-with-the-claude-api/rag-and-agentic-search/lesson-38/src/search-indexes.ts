import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { cosineSimilarity, EMBEDDING_MODEL } from './embeddings.ts';

const databasePath = fileURLToPath(new URL('../handbook-hybrid.sqlite', import.meta.url));
const stopWords = new Set(
  'a an and are can could did do does for from how i in is it me of on or that the to was were what when where which who with would you'.split(' '),
);

export function replaceIndexes(chunks: readonly { id: string; text: string; vector: number[] }[]): void {
  const db = new DatabaseSync(databasePath);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS vectors (
        id TEXT PRIMARY KEY, content TEXT NOT NULL, model TEXT NOT NULL, embedding TEXT NOT NULL
      ) STRICT;
      CREATE VIRTUAL TABLE IF NOT EXISTS chunks USING fts5(id UNINDEXED, content);
      DELETE FROM vectors;
      DELETE FROM chunks;
    `);
    const vectorInsert = db.prepare('INSERT INTO vectors VALUES (?, ?, ?, ?)');
    const lexicalInsert = db.prepare('INSERT INTO chunks (id, content) VALUES (?, ?)');
    for (const { id, text, vector } of chunks) {
      vectorInsert.run(id, text, EMBEDDING_MODEL, JSON.stringify(vector));
      lexicalInsert.run(id, text);
    }
    db.exec('COMMIT');
  } finally {
    db.close();
  }
}

export function searchIndexes(question: string, queryVector: readonly number[], limit: number) {
  if (!existsSync(databasePath)) throw new Error('No hybrid index found. Run make index.');
  const words = new Set(question.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? []);
  const terms = [...words].filter((word) => !stopWords.has(word));
  const match = terms.map((term) => `"${term}"`).join(' OR ');

  const db = new DatabaseSync(databasePath, { readOnly: true });
  try {
    // Read both rankings from the same snapshot if the index is being rebuilt.
    db.exec('PRAGMA busy_timeout = 5000; BEGIN');
    db.function('cosine_distance', (value) => {
      if (typeof value !== 'string') throw new Error('Expected a JSON embedding.');
      return 1 - cosineSimilarity(queryVector, JSON.parse(value) as number[]);
    });
    const semanticRows = db.prepare(`
      SELECT id, content, cosine_distance(embedding) AS distance
      FROM vectors WHERE model = ?
      ORDER BY distance, rowid LIMIT ?
    `).all(EMBEDDING_MODEL, limit);
    if (semanticRows.length === 0) throw new Error(`No indexed vectors for ${EMBEDDING_MODEL}. Run make index.`);

    const lexicalRows = match ? db.prepare(`
      SELECT id, content, bm25(chunks) AS score
      FROM chunks WHERE chunks MATCH ?
      ORDER BY score, rowid LIMIT ?
    `).all(match, limit) : [];
    return {
      terms,
      semantic: semanticRows.map((row) => ({
        id: String(row.id), text: String(row.content), distance: Number(row.distance),
      })),
      lexical: lexicalRows.map((row) => ({
        id: String(row.id), text: String(row.content), score: Number(row.score),
      })),
    };
  } finally {
    db.close();
  }
}
