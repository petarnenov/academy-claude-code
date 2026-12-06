import type Anthropic from '@anthropic-ai/sdk';

// The course's add_user_message and add_assistant_message, updated for multi-block content. The
// API keeps no history, so the app sends the whole conversation with every request.

export const userMessage = (content: string | Anthropic.ContentBlockParam[]): Anthropic.MessageParam => ({
  role: 'user',
  content,
});

// The tool results go back in a user message. They must come first in its content: text after them
// is allowed, text before them makes the API return a 400.
export const toolResultsMessage = (results: Anthropic.ToolResultBlockParam[]): Anthropic.MessageParam => userMessage(results);

// The course's text_from_message: the text blocks of a reply, joined. Thinking and tool_use blocks
// are for the app, not the user.
export const textFromMessage = ({ content }: Pick<Anthropic.Message, 'content'>): string =>
  content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');

// Keeps every block of the reply: text, tool_use and thinking. Keeping only the text would lose
// the tool call that the tool result in the next request answers, and the API rejects a
// tool_result without its tool_use.
export const assistantMessage = ({ content }: Anthropic.Message): Anthropic.MessageParam => ({
  role: 'assistant',
  content,
});
