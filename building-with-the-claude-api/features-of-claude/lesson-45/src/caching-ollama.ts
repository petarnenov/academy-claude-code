import dotenv from 'dotenv';
import { type ChatResponse, Ollama } from 'ollama';
import { compareCacheUse } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const model = 'gpt-oss:120b';

// The API returns this field, but the SDK types do not include it yet.
type CachedChatResponse = ChatResponse & { prompt_eval_cached_count?: number };

await compareCacheUse(model, async ({ tools, system, question }) => {
  const reply: CachedChatResponse = await client.chat({
    model,
    tools: tools.map((tool) => ({ type: 'function', function: tool })),
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: question },
    ],
  });
  return {
    answer: reply.message.content,
    requestedTools: (reply.message.tool_calls ?? []).map((call) => call.function.name),
    inputTokens: reply.prompt_eval_count,
    cacheReadTokens: reply.prompt_eval_cached_count,
  };
});
