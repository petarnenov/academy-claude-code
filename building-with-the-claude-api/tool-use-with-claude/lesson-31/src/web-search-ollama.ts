import dotenv from 'dotenv';
import { Ollama, type Message } from 'ollama';
import { z } from 'zod';
import { runOllamaConversation } from './run-conversation-ollama.ts';
import { toOllamaTool } from './tools/ollama-tool.ts';
import { DEFAULT_QUESTION, MAX_SEARCHES, SEARCH_PROMPT } from './web-search-demo.ts';
import { serializeSearchResults, webSearchResultSchema } from './web-search-results.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'gpt-oss:120b-cloud';
const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const searchInput = z.strictObject({
  query: z.string().trim().min(1).describe('The web search query.'),
});
const tool = toOllamaTool({
  name: 'web_search',
  description: 'Search the public web and return titles, URLs and snippets.',
  input_schema: { ...z.toJSONSchema(searchInput), type: 'object' },
});

const sources = new Map<string, string>();
let searches = 0;
const messages: Message[] = [
  { role: 'system', content: SEARCH_PROMPT + ' Include full Markdown links in the answer.' },
  { role: 'user', content: process.argv[2] ?? DEFAULT_QUESTION },
];
const { answer } = await runOllamaConversation(
  async (messages) => (await client.chat({ model: MODEL, messages, tools: [tool] })).message,
  messages,
  {
    onReply({ tool_calls = [] }) {
      for (const { function: fn } of tool_calls) console.log(`  → ${fn.name}(${JSON.stringify(fn.arguments)})`);
    },
  },
  async ({ id, name, input }) => {
    const result = { type: 'tool_result', tool_use_id: id } as const;
    if (name !== 'web_search') return { ...result, is_error: true, content: 'Unknown tool. Use web_search.' };
    const parsed = searchInput.safeParse(input);
    if (!parsed.success) return { ...result, is_error: true, content: z.prettifyError(parsed.error) };
    if (searches >= MAX_SEARCHES) {
      return { ...result, is_error: true, content: 'Search limit reached. Answer using the available results.' };
    }
    searches++;
    try {
      const response = await client.webSearch(parsed.data);
      const results = z.array(webSearchResultSchema).parse(response.results);
      console.log(`  ← ${results.length} results`);
      for (const { url, title } of results) sources.set(url, title);
      return { ...result, content: serializeSearchResults(results) };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`  ← Search error: ${message}`);
      return { ...result, is_error: true, content: 'Web search failed.' };
    }
  },
);
console.log(`${MODEL}: ${answer.content}`);

if (sources.size > 0) {
  console.log('Search results:');
  for (const [url, title] of sources) console.log(`  ${title} — ${url}`);
}
