import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import test from 'node:test';
import { serializeSearchResults, webSearchResultSchema } from './web-search-results.ts';

test('limits large search responses while keeping usable source URLs', () => {
  const results = Array.from({ length: 10 }, (_, index) => ({
    title: `Release ${index}`,
    url: `https://nodejs.org/releases/${index}`,
    content: 'Release notes. '.repeat(60_000),
  }));

  const text = serializeSearchResults(results);
  const snippets = webSearchResultSchema.array().parse(JSON.parse(text));
  assert.ok(Buffer.byteLength(text) <= 16_000);
  assert.ok(snippets.length > 0 && snippets.length < results.length);
  assert.equal(snippets[0].title, results[0].title);
  assert.equal(snippets[0].url, results[0].url);
  assert.equal(snippets[0].content, results[0].content.slice(0, 2_000) + '…');
});

test('counts escaped JSON and multibyte text against the byte limit', () => {
  const result = { title: 'Release', url: 'https://nodejs.org/', content: '漢\n"'.repeat(800) };
  const text = serializeSearchResults(Array.from({ length: 10 }, () => result));
  assert.ok(Buffer.byteLength(text) <= 16_000);
  assert.ok(webSearchResultSchema.array().parse(JSON.parse(text)).length > 0);
});
