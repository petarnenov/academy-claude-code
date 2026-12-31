import { Client, type ContentBlock, type Prompt, type Tool, type Transport } from '@modelcontextprotocol/client';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };
export type ToolOutput = { text: string; isError: boolean };

export class McpClient {
  readonly #client = new Client({ name: 'lesson-56', version: '1.0.0' });

  async connect(transport: Transport): Promise<void> {
    await this.#client.connect(transport);
  }

  async listPrompts(): Promise<Prompt[]> {
    const { prompts } = await this.#client.listPrompts();
    return prompts;
  }

  async getPrompt(name: string, args: Record<string, string>): Promise<ChatMessage[]> {
    const { messages } = await this.#client.getPrompt({ name, arguments: args });
    return messages.map(({ role, content }) => ({ role, content: requireText(content) }));
  }

  async listTools(): Promise<Tool[]> {
    const { tools } = await this.#client.listTools();
    return tools;
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<ToolOutput> {
    const { content, isError = false } = await this.#client.callTool({ name, arguments: args });
    return { text: content.map(requireText).join('\n'), isError };
  }

  async close(): Promise<void> {
    await this.#client.close();
  }
}

function requireText(content: ContentBlock): string {
  if (content.type !== 'text') throw new Error(`This lesson supports only text content, not ${content.type}`);
  return content.text;
}
