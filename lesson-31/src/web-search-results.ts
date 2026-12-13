import { Buffer } from 'node:buffer';
import { z } from 'zod';

const MAX_SNIPPET_LENGTH = 2_000;
const MAX_TOOL_RESULT_BYTES = 16_000;

export const webSearchResultSchema = z.object({
  title: z.string(),
  url: z.string(),
  content: z.string(),
});

type WebSearchResult = z.output<typeof webSearchResultSchema>;

export function serializeSearchResults(results: readonly WebSearchResult[]): string {
  const snippets: string[] = [];
  let bytes = 2; // The surrounding JSON array brackets.
  for (const { title, url, content } of results) {
    const snippet = content.length > MAX_SNIPPET_LENGTH
      ? content.slice(0, MAX_SNIPPET_LENGTH) + '…'
      : content;
    const entry = JSON.stringify({ title, url, content: snippet });
    const entryBytes = Buffer.byteLength(entry) + (snippets.length > 0 ? 1 : 0);
    if (bytes + entryBytes > MAX_TOOL_RESULT_BYTES) continue;
    snippets.push(entry);
    bytes += entryBytes;
  }
  return `[${snippets.join(',')}]`;
}
