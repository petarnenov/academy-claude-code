import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { cosineSimilarity, EMBEDDING_MODEL } from './embeddings.ts';

const databasePath = fileURLToPath(new URL('../handbook.sqlite', import.meta.url));

type IndexedChunk = {
  id: string;
  text: string;
  vector: number[];
};

export function replaceIndex(strategy: string, chunks: readonly IndexedChunk[]): void {
  const db = new DatabaseSync(databasePath);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS index_info (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        model TEXT NOT NULL,
        strategy TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS chunks (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL,
        embedding TEXT NOT NULL
      ) STRICT;
      DELETE FROM chunks;
    `);
    db.prepare(`
      INSERT INTO index_info (id, model, strategy) VALUES (1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET model = excluded.model, strategy = excluded.strategy
    `).run(EMBEDDING_MODEL, strategy);

    const insert = db.prepare('INSERT INTO chunks (id, content, embedding) VALUES (?, ?, ?)');
    for (const { id, text, vector } of chunks) insert.run(id, text, JSON.stringify(vector));
    db.exec('COMMIT');
  } finally {
    db.close(); // Closing an uncommitted transaction rolls it back.
  }
}

export function searchIndex(queryVector: readonly number[], limit: number) {
  if (!existsSync(databasePath)) throw new Error('No handbook database found. Run make index.');
  const db = new DatabaseSync(databasePath, { readOnly: true });
  try {
    db.exec('PRAGMA busy_timeout = 5000');
    // Keep the query vector in the closure and deserialize each stored vector once per search.
    db.function('cosine_distance', (embedding) => {
      if (typeof embedding !== 'string') throw new Error('Expected a JSON embedding.');
      return 1 - cosineSimilarity(queryVector, JSON.parse(embedding) as number[]);
    });
    const rows = db.prepare(`
      SELECT chunks.id, chunks.content, index_info.strategy, count(*) OVER () AS total,
             cosine_distance(chunks.embedding) AS distance
      FROM chunks CROSS JOIN index_info
      WHERE index_info.model = ?
      ORDER BY distance, chunks.rowid
      LIMIT ?
    `).all(EMBEDDING_MODEL, limit);

    if (rows.length === 0) throw new Error(`No indexed chunks for ${EMBEDDING_MODEL}. Run make index.`);
    const hits = rows.map((row) => ({
      id: String(row.id),
      text: String(row.content),
      distance: Number(row.distance),
    }));
    return { hits, strategy: String(rows[0].strategy), total: Number(rows[0].total) };
  } finally {
    db.close();
  }
}
