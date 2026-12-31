import { fileURLToPath } from 'node:url';
import type { Tool } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { type ChatMessage, McpClient, type ToolOutput } from './mcp-client.ts';
import { parsePromptCommand, usage } from './prompt-command.ts';

const SERVER_PATH = fileURLToPath(new URL('./server.ts', import.meta.url));
const DEFAULT_COMMAND = '/format plan.md';

export const MAX_MODEL_REQUESTS = 6;

export type Conversation = {
  messages: ChatMessage[];
  tools: Tool[];
  callTool: (name: string, args: Record<string, unknown>) => Promise<ToolOutput>;
};

export async function runPromptCommand(
  label: string,
  answer: (conversation: Conversation) => Promise<string>,
): Promise<void> {
  const line = process.argv[2]?.trim() || process.env.COMMAND?.trim() || DEFAULT_COMMAND;
  const client = new McpClient();
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [SERVER_PATH] }));
  try {
    const prompts = await client.listPrompts();
    console.log('Prompts on the server:');
    for (const prompt of prompts) console.log(`  ${usage(prompt)} — ${prompt.description}`);

    const { name, args } = parsePromptCommand(line, prompts);
    const messages = await client.getPrompt(name, args);
    console.log(`\nMessages for "${line}":`);
    for (const { role, content } of messages) console.log(`[${role}] ${content}`);

    console.log(`\n${label}`);
    const text = await answer({ messages, tools: await client.listTools(), callTool: withLog(client) });
    console.log(`\nAnswer:\n${text || '(no answer text returned)'}`);
  } finally {
    await client.close();
  }
}

function withLog(client: McpClient): Conversation['callTool'] {
  return async (name, args) => {
    const output = await client.callTool(name, args);
    console.log(`Tool: ${name}(${args.doc_id ?? ''}) → ${output.isError ? `error: ${output.text}` : 'ok'}`);
    return output;
  };
}
