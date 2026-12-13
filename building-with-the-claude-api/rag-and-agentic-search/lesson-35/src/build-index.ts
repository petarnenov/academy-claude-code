import { chunkHandbook } from './chunking.ts';
import { embed, EMBEDDING_MODEL } from './embeddings.ts';
import { handbook } from './handbook.ts';
import { saveIndex } from './vector-index.ts';

const strategy = process.env.STRATEGY?.trim() || 'sections';
const chunks = chunkHandbook(handbook, strategy);
if (chunks.length === 0) throw new Error('The handbook has no text to index.');

const vectors = await embed(chunks.map(({ text }) => text));
saveIndex({
  model: EMBEDDING_MODEL,
  strategy,
  chunks: chunks.map((chunk, index) => ({ ...chunk, vector: vectors[index] })),
});
console.log(`Indexed ${chunks.length} chunks (${strategy}, ${vectors[0].length} dimensions) in handbook-index.json.`);
