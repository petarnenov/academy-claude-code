import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const databasePath = fileURLToPath(new URL('../handbook-bm25.sqlite', import.meta.url));
const stopWords = new Set(
  'a an and are can could did do does for from how i in is it me of on or that the to was were what when where which who with would you'.split(' '),
);

export function replaceIndex(chunks: readonly { id: string; text: string }[]): void {
  const db = new DatabaseSync(databasePath);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      BEGIN IMMEDIATE;
      CREATE VIRTUAL TABLE IF NOT EXISTS chunks USING fts5(id UNINDEXED, content);
      DELETE FROM chunks;
    `);
    const insert = db.prepare('INSERT INTO chunks (id, content) VALUES (?, ?)');
    for (const { id, text } of chunks) insert.run(id, text);
    db.exec('COMMIT');
  } finally {
    db.close();
  }
}

export function searchIndex(question: string, limit: number) {
  if (!existsSync(databasePath)) throw new Error('No BM25 index found. Run make index.');
  const words = new Set(question.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? []);
  const terms = [...words].filter((word) => !stopWords.has(word));
  if (terms.length === 0) return { terms, hits: [] };

  // Quote each term so user text is never interpreted as FTS5 query syntax.
  const match = terms.map((term) => `"${term}"`).join(' OR ');
  const db = new DatabaseSync(databasePath, { readOnly: true });
  try {
    db.exec('PRAGMA busy_timeout = 5000');
    const hits = db.prepare(`
      SELECT id, content, bm25(chunks) AS score
      FROM chunks
      WHERE chunks MATCH ?
      ORDER BY score, rowid
      LIMIT ?
    `).all(match, limit).map((row) => ({
      id: String(row.id),
      text: String(row.content),
      score: Number(row.score),
    }));
    return { terms, hits };
  } finally {
    db.close();
  }
}
