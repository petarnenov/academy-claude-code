import { chunkHandbook } from './chunking.ts';
import { handbook } from './handbook.ts';
import { replaceIndex } from './lexical-index.ts';

const strategy = process.env.STRATEGY?.trim() || 'sections';
const chunks = chunkHandbook(handbook, strategy);
if (chunks.length === 0) throw new Error('The handbook has no text to index.');

replaceIndex(chunks);
console.log(`Indexed ${chunks.length} chunks (${strategy}) in handbook-bm25.sqlite.`);
