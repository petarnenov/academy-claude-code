import type Anthropic from '@anthropic-ai/sdk';

// The course's add_user_message and add_assistant_message, updated for multi-block content. The
// API keeps no history, so the app sends the whole conversation with every request.

export const userMessage = (content: string | Anthropic.ContentBlockParam[]): Anthropic.MessageParam => ({
  role: 'user',
  content,
});

// Keeps every block of the reply: text, tool_use and thinking. Keeping only the text would lose
// the tool call that the tool result in the next request answers, and the API rejects a
// tool_result without its tool_use.
export const assistantMessage = ({ content }: Anthropic.Message): Anthropic.MessageParam => ({
  role: 'assistant',
  content,
});
