import { randomUUID } from 'node:crypto';
import { SYSTEM_PROMPT } from './handbook.ts';
import { TOOLS, type ToolDefinition } from './tools.ts';

const FIRST_QUESTION = 'When can I collect a package?';
const DEFAULT_FOLLOW_UP = 'Which meeting rooms have a video camera?';

export type ChatRequest = { tools: ToolDefinition[]; system: string; question: string };

type Result = {
  answer: string;
  requestedTools: string[];
  inputTokens: number;
  cacheReadTokens: number | undefined;
  cacheWriteTokens?: number;
};

export async function compareCacheUse(
  label: string,
  request: (chat: ChatRequest) => Promise<Result>,
): Promise<void> {
  const followUp = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_FOLLOW_UP;
  const tools = startUncachedSession(TOOLS);
  const requests: Record<string, ChatRequest> = {
    'First request': { tools, system: SYSTEM_PROMPT, question: FIRST_QUESTION },
    'Same tools and system prompt, new question': { tools, system: SYSTEM_PROMPT, question: followUp },
    'Text added at the start of the system prompt': { tools, system: `Today is Monday.\n\n${SYSTEM_PROMPT}`, question: followUp },
    'Last tool description changed': { tools: changeLastTool(tools), system: SYSTEM_PROMPT, question: followUp },
  };
  console.log(label);

  // Requests run one at a time because a cache entry must exist before the next one can read it.
  for (const [name, chat] of Object.entries(requests)) {
    console.log(`\n${name}`);
    const started = performance.now();
    const result = await request(chat);
    console.log(`Time: ${Math.round(performance.now() - started)} ms`);
    console.log(`Input tokens: ${result.inputTokens} · ${describeCacheUse(result)}`);
    if (result.requestedTools.length > 0) console.log(`Tools requested (not run): ${result.requestedTools.join(', ')}`);
    console.log(`Answer: ${result.answer || '(no answer text returned)'}`);
  }
}

// A unique ID at the start of the prompt keeps this run from reading an earlier run's cache.
function startUncachedSession([firstTool, ...otherTools]: ToolDefinition[]): ToolDefinition[] {
  return [{ ...firstTool, description: `Session ${randomUUID()}. ${firstTool.description}` }, ...otherTools];
}

function changeLastTool(tools: ToolDefinition[]): ToolDefinition[] {
  const lastTool = tools[tools.length - 1];
  return [...tools.slice(0, -1), { ...lastTool, description: `${lastTool.description} Ask for the location first.` }];
}

function describeCacheUse({ inputTokens, cacheReadTokens, cacheWriteTokens }: Result): string {
  if (cacheReadTokens === undefined) return 'cache use unavailable';
  const share = inputTokens > 0 ? Math.round((cacheReadTokens / inputTokens) * 100) : 0;
  const read = `read from cache: ${cacheReadTokens} (${share}%)`;
  return cacheWriteTokens === undefined ? read : `${read} · written to cache: ${cacheWriteTokens}`;
}
