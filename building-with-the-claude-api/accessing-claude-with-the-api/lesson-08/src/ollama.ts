import dotenv from 'dotenv';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { Ollama, type Message } from 'ollama';
import { z } from 'zod';
import { formatAnswer, SYSTEM_PROMPT, TutorAnswerSchema } from './schema.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'gpt-oss:120b-cloud';
const MAX_TOKENS = 1000;
const TEMPERATURE = 0.2;
const EXIT_COMMAND = 'exit';
const ANSWER_JSON_SCHEMA = z.toJSONSchema(TutorAnswerSchema);
// Ollama Cloud does not enforce `format` for gpt-oss, so the schema is also spelled out in the
// prompt and every reply is still validated.
const JSON_INSTRUCTION = `Respond only with JSON that matches this schema: ${JSON.stringify(ANSWER_JSON_SCHEMA)}`;

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const conversation: Message[] = [
  { role: 'system', content: `${SYSTEM_PROMPT} ${JSON_INSTRUCTION}` },
];

async function askOllama(userText: string): Promise<string> {
  conversation.push({ role: 'user', content: userText });

  const reply = await client.chat({
    model: MODEL,
    messages: conversation,
    format: ANSWER_JSON_SCHEMA,
    options: { num_predict: MAX_TOKENS, temperature: TEMPERATURE },
  });
  conversation.push({ role: 'assistant', content: reply.message.content });

  return parseAnswer(reply.message.content);
}

function parseAnswer(replyText: string): string {
  try {
    const answer = TutorAnswerSchema.safeParse(JSON.parse(replyText));
    if (!answer.success) return `[reply does not match the schema] ${answer.error.message}`;
    return formatAnswer(answer.data);
  } catch {
    return `[reply is not JSON] ${replyText}`;
  }
}

const terminal = createInterface({ input, output });
console.log(`Ask ${MODEL}; answers come back as JSON. Type "${EXIT_COMMAND}" to quit.`);
const showPrompt = () => output.write('You: ');
showPrompt();

for await (const line of terminal) {
  const userText = line.trim();
  if (userText === EXIT_COMMAND) break;
  if (userText) output.write(`Ollama:\n${await askOllama(userText)}\n`);
  showPrompt();
}

terminal.close();
