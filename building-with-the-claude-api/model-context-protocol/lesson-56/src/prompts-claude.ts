import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { type Conversation, MAX_MODEL_REQUESTS, runPromptCommand } from './demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const model = 'claude-haiku-5-5';

await runPromptCommand(model, async ({ messages, tools, callTool }) => {
  const history: Anthropic.MessageParam[] = [...messages];
  for (let request = 0; request < MAX_MODEL_REQUESTS; request++) {
    const { content } = await client.messages.create({
      model,
      max_tokens: 8192,
      tools: tools.map(({ name, description, inputSchema }) => ({ name, description, input_schema: inputSchema })),
      messages: history,
    });
    const toolUses = content.filter((block) => block.type === 'tool_use');
    if (toolUses.length === 0) return content.filter((block) => block.type === 'text').map((block) => block.text).join('\n');
    history.push({ role: 'assistant', content }, { role: 'user', content: await runTools(toolUses, callTool) });
  }
  throw new Error(`No final answer after ${MAX_MODEL_REQUESTS} requests`);
});

async function runTools(
  toolUses: Anthropic.ToolUseBlock[],
  callTool: Conversation['callTool'],
): Promise<Anthropic.ToolResultBlockParam[]> {
  const results: Anthropic.ToolResultBlockParam[] = [];
  for (const { id, name, input } of toolUses) {
    const { text, isError } = await callTool(name, input as Record<string, unknown>);
    results.push({ type: 'tool_result', tool_use_id: id, content: text, is_error: isError });
  }
  return results;
}
