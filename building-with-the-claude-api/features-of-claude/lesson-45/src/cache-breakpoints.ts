import type Anthropic from '@anthropic-ai/sdk';
import type { ToolDefinition } from './tools.ts';

const CACHE_BREAKPOINT = { type: 'ephemeral' } as const;

export function cacheableTools(tools: ToolDefinition[]): Anthropic.Tool[] {
  return tools.map(({ name, description, parameters }, index) => ({
    name,
    description,
    input_schema: parameters,
    ...(index === tools.length - 1 && { cache_control: CACHE_BREAKPOINT }),
  }));
}

export function cacheableSystem(text: string): Anthropic.TextBlockParam[] {
  return [{ type: 'text', text, cache_control: CACHE_BREAKPOINT }];
}
