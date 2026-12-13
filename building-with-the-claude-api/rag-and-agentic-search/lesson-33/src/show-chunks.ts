import { chunkHandbook, strategies } from './chunking.ts';
import { handbook } from './handbook.ts';

const selected = process.env.STRATEGY?.trim();
for (const strategy of selected ? [selected] : Object.keys(strategies)) {
  const chunks = chunkHandbook(handbook, strategy);
  console.log(`\n${strategy} (${chunks.length} chunks)`);
  for (const { id, text } of chunks) console.log(`[${id}] ${JSON.stringify(text)}`);
}
