import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readReport } from './demo.ts';
import { readPdfPages } from './pdf-pages.ts';

const pages = await readPdfPages(await readReport());

test('returns the text of each page in order', () => {
  assert.equal(pages.length, 2);
  assert.match(pages[0].text, /ParcelGo/);
  assert.match(pages[1].text, /Average visitors by weekday/);
});

test('renders each page as a PNG image', () => {
  for (const page of pages) {
    const signature = Buffer.from(page.imageBase64, 'base64').subarray(1, 4).toString();
    assert.equal(signature, 'PNG');
  }
});

test('leaves the highest chart value out of the extracted text', () => {
  assert.doesNotMatch(pages[1].text, /\b90\b/);
});
