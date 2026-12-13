import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import dotenv from 'dotenv';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { formatAnswer, SYSTEM_PROMPT, TutorAnswerSchema } from './schema.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 1000;
const EXIT_COMMAND = 'exit';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const conversation: Anthropic.MessageParam[] = [];

async function askClaude(userText: string): Promise<string> {
  conversation.push({ role: 'user', content: userText });

  const reply = await client.messages.parse({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: conversation,
    // Older lessons got bare JSON by prefilling the assistant turn with "```json" and setting
    // stop_sequences: ["```"]. Current models reject assistant prefill (400), and a stop
    // sequence alone can cut the reply at an opening fence. output_config.format constrains the
    // reply to the schema instead.
    output_config: { format: zodOutputFormat(TutorAnswerSchema) },
  });
  conversation.push({ role: 'assistant', content: reply.content });

  if (!reply.parsed_output) return `[no structured answer, stop reason: ${reply.stop_reason}]`;
  return formatAnswer(reply.parsed_output);
}

const terminal = createInterface({ input, output });
console.log(`Ask Claude; answers come back as JSON. Type "${EXIT_COMMAND}" to quit.`);
const showPrompt = () => output.write('You: ');
showPrompt();

for await (const line of terminal) {
  const userText = line.trim();
  if (userText === EXIT_COMMAND) break;
  if (userText) output.write(`Claude:\n${await askClaude(userText)}\n`);
  showPrompt();
}

terminal.close();
