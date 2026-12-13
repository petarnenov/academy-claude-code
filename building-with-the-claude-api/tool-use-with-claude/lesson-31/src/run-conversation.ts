import type Anthropic from '@anthropic-ai/sdk';
import { assistantMessage, toolResultsMessage } from './conversation.ts';
import { runToolCalls } from './tools/run-tool.ts';

// Sends the conversation to Claude, with the tools, and returns the whole reply.
export type Chat = (messages: Anthropic.MessageParam[]) => Promise<Anthropic.Message>;

export interface ConversationObserver {
  onReply?(reply: Anthropic.Message): void;
  onToolResults?(results: Anthropic.ToolResultBlockParam[]): void;
}

export interface ConversationTurn {
  /** The history with this turn appended: every reply and every tool result */
  messages: Anthropic.MessageParam[];
  /** Claude's last reply, the one that did not ask for a tool */
  answer: Anthropic.Message;
}

// A question can need several tools in sequence: "what day is 103 days from today" needs the
// current date first, then the sum. Stops a model that keeps calling tools; Anthropic's guidance is
// to limit how many rounds the loop allows.
export const MAX_TOOL_ROUNDS = 10;

// The course's run_conversation: ask, and while Claude asks for tools, run them and send the
// results back. Returns a new history instead of changing the one it was given.
export async function runConversation(
  chat: Chat,
  messages: Anthropic.MessageParam[],
  observer: ConversationObserver = {},
  executeTools = runToolCalls,
): Promise<ConversationTurn> {
  const history = [...messages];
  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const reply = await chat(history);
    history.push(assistantMessage(reply));
    observer.onReply?.(reply);
    if (reply.stop_reason === 'pause_turn') continue;
    if (reply.stop_reason !== 'tool_use') return { messages: history, answer: reply };

    const results = executeTools(reply);
    observer.onToolResults?.(results);
    history.push(toolResultsMessage(results));
  }
  throw new Error(`Claude did not finish after ${MAX_TOOL_ROUNDS} rounds`);
}
