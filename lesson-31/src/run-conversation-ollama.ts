import type Anthropic from '@anthropic-ai/sdk';
import type { Message } from 'ollama';
import { toOllamaToolMessage } from './tools/ollama-tool.ts';
import { runTool } from './tools/run-tool.ts';
import { MAX_TOOL_ROUNDS } from './run-conversation.ts';

// Sends the conversation to the model, with the tools, and returns its reply message.
export type OllamaChat = (messages: Message[]) => Promise<Message>;

export interface OllamaConversationObserver {
  onReply?(reply: Message): void;
  onToolResults?(results: Message[]): void;
}

// The same loop with Ollama: the model is done when its reply has no tool calls.
export async function runOllamaConversation(
  chat: OllamaChat,
  messages: Message[],
  observer: OllamaConversationObserver = {},
  executeTool: (call: Parameters<typeof runTool>[0]) =>
    Anthropic.ToolResultBlockParam | Promise<Anthropic.ToolResultBlockParam> = runTool,
): Promise<{ messages: Message[]; answer: Message }> {
  const history = [...messages];
  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const reply = await chat(history);
    history.push(reply);
    observer.onReply?.(reply);
    const toolCalls = reply.tool_calls ?? [];
    if (toolCalls.length === 0) return { messages: history, answer: reply };

    const results: Message[] = [];
    for (const [index, toolCall] of toolCalls.entries()) {
      const { name, arguments: input } = toolCall.function;
      // Ollama Cloud sends an id, but the ollama package's ToolCall type does not declare it yet.
      const id = (toolCall as { id?: string }).id ?? `call_${index}`;
      results.push(toOllamaToolMessage(name, await executeTool({ id, name, input })));
    }
    observer.onToolResults?.(results);
    history.push(...results);
  }
  throw new Error(`The model was still calling tools after ${MAX_TOOL_ROUNDS} rounds`);
}
