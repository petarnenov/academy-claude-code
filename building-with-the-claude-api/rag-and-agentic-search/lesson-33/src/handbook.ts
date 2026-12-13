import { readFileSync } from 'node:fs';

export const handbook = readFileSync(new URL('../handbook.md', import.meta.url), 'utf8').trim();
