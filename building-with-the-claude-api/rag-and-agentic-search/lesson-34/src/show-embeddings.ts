import { retrieve } from './rag.ts';

const { queryVector, ranked } = await retrieve();
const sample = queryVector.slice(0, 6).map((value) => value.toFixed(5)).join(', ');
console.log(`Query vector excerpt: [${sample}, …]`);
console.log('Chunks ranked by cosine similarity:');
for (const { id, score, text } of ranked) console.log(`  ${score.toFixed(4)}  [${id}] ${text.split('\n')[0]}`);
