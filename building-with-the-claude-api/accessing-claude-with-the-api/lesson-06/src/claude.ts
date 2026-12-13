import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 500;
// No TEMPERATURE here: the Claude API rejects temperature/top_p/top_k since API version
// 2026-10-21. The closest Claude knob is output_config.effort (see README), which controls
// how deeply the model thinks, not how random its answers are.
const EXIT_COMMAND = 'exit';
const SYSTEM_PROMPT =
  'You are a friendly tutor in a programming course. Answer in at most two sentences.';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const conversation: Anthropic.MessageParam[] = [];

async function sendToClaude(userText: string): Promise<string> {
  conversation.push({ role: 'user', content: userText });

  const reply = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: conversation,
  });

  conversation.push({ role: 'assistant', content: reply.content });
  return textOf(reply);
}

function textOf(message: Anthropic.Message): string {
  return message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');
}

const terminal = createInterface({ input, output });
console.log(`Chat with Claude. Type "${EXIT_COMMAND}" to quit.`);
const showPrompt = () => output.write('You: ');
showPrompt();

for await (const line of terminal) {
  const userText = line.trim();
  if (userText === EXIT_COMMAND) break;
  if (userText) console.log(`Claude: ${await sendToClaude(userText)}`);
  showPrompt();
}

terminal.close();
