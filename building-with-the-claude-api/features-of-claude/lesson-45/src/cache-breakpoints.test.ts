import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cacheableSystem, cacheableTools } from './cache-breakpoints.ts';
import { TOOLS } from './tools.ts';

test('marks only the last tool as a cache breakpoint', () => {
  const marked = cacheableTools(TOOLS).filter((tool) => tool.cache_control);
  assert.deepEqual(marked.map((tool) => tool.name), [TOOLS[TOOLS.length - 1].name]);
});

test('leaves the original tool definitions unchanged', () => {
  const before = structuredClone(TOOLS);
  cacheableTools(TOOLS);
  assert.deepEqual(TOOLS, before);
});

test('marks the system prompt as a cache breakpoint', () => {
  assert.deepEqual(cacheableSystem('Handbook'), [
    { type: 'text', text: 'Handbook', cache_control: { type: 'ephemeral' } },
  ]);
});
