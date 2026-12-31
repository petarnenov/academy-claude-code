import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { cacheableSystem, cacheableTools } from './cache-breakpoints.ts';
import { compareCacheUse } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const model = 'claude-haiku-5-5';

await compareCacheUse(model, async ({ tools, system, question }) => {
  const { content, usage } = await client.messages.create({
    model,
    max_tokens: 8192,
    tools: cacheableTools(tools),
    system: cacheableSystem(system),
    messages: [{ role: 'user', content: question }],
  });
  const cacheReadTokens = usage.cache_read_input_tokens ?? 0;
  const cacheWriteTokens = usage.cache_creation_input_tokens ?? 0;
  return {
    answer: content.filter((block) => block.type === 'text').map((block) => block.text).join('\n'),
    requestedTools: content.filter((block) => block.type === 'tool_use').map((block) => block.name),
    // Claude's input_tokens counts only the tokens after the last cache breakpoint.
    inputTokens: usage.input_tokens + cacheReadTokens + cacheWriteTokens,
    cacheReadTokens,
    cacheWriteTokens,
  };
});
