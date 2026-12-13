import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { userMessage } from './conversation.ts';
import { runConversation } from './run-conversation.ts';
import { DEFAULT_QUESTION, MAX_SEARCHES, SEARCH_PROMPT } from './web-search-demo.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const client = new Anthropic();
const tool = {
  type: 'web_search_20250305',
  name: 'web_search',
  max_uses: MAX_SEARCHES,
} satisfies Anthropic.WebSearchTool20250305;

const { answer } = await runConversation(
  (messages) => client.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 4096,
    system: SEARCH_PROMPT,
    tools: [tool],
    messages,
  }),
  [userMessage(process.argv[2] ?? DEFAULT_QUESTION)],
  {
    onReply({ content }) {
      for (const block of content) {
        switch (block.type) {
          case 'server_tool_use':
            if (block.name === 'web_search') console.log(`  → web_search(${JSON.stringify(block.input)})`);
            break;
          case 'web_search_tool_result':
            if (Array.isArray(block.content)) {
              console.log(`  ← ${block.content.length} results`);
              for (const { title, url } of block.content) console.log(`    ${title} — ${url}`);
            } else {
              console.log(`  ← Search error: ${block.content.error_code}`);
            }
            break;
          case 'text':
            console.log(block.text);
            for (const citation of block.citations ?? []) {
              if (citation.type === 'web_search_result_location') {
                console.log(`  Source: ${citation.title ?? citation.url} — ${citation.url}`);
              }
            }
        }
      }
    },
  },
);
if (answer.stop_reason !== 'end_turn') console.log(`Stopped: ${answer.stop_reason}`);
