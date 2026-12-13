import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { textFromMessage, userMessage } from './conversation.ts';
import { runConversation } from './run-conversation.ts';
import { setupTextEditDemo, WORKSPACE_PROMPT } from './text-edit-demo.ts';
import { runTextEditorCalls, TEXT_EDITOR_TOOL } from './tools/text-editor.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const { directory, question } = setupTextEditDemo(process.argv[2]);

const { answer } = await runConversation(
  (messages) => client.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 16000,
    system: WORKSPACE_PROMPT,
    tools: [TEXT_EDITOR_TOOL],
    messages,
  }),
  [userMessage(question)],
  {
    onReply(reply) {
      for (const block of reply.content) {
        if (block.type === 'tool_use') console.log(`  → ${block.name}(${JSON.stringify(block.input)})`);
      }
    },
    onToolResults(results) {
      for (const { content, is_error } of results) console.log(`  ← ${is_error ? 'error: ' : ''}${content}`);
    },
  },
  (reply) => runTextEditorCalls(directory, reply),
);

console.log(`Claude: ${textFromMessage(answer)}`);
