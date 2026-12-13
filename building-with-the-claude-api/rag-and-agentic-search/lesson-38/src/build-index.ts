import { chunkHandbook } from './chunking.ts';
import { embed } from './embeddings.ts';
import { handbook } from './handbook.ts';
import { replaceIndexes } from './search-indexes.ts';

const strategy = process.env.STRATEGY?.trim() || 'sections';
const chunks = chunkHandbook(handbook, strategy);
if (chunks.length === 0) throw new Error('The handbook has no text to index.');

const vectors = await embed(chunks.map(({ text }) => text));
replaceIndexes(chunks.map((chunk, index) => ({ ...chunk, vector: vectors[index] })));
console.log(`Indexed ${chunks.length} chunks (${strategy}) for BM25 and vector search in handbook-hybrid.sqlite.`);
