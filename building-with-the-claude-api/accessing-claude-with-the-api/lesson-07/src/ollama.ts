import dotenv from 'dotenv';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { Ollama, type Message } from 'ollama';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'gpt-oss:120b-cloud';
const MAX_TOKENS = 500;
const TEMPERATURE = 0.2;
const EXIT_COMMAND = 'exit';
const SYSTEM_PROMPT =
  'You are a friendly tutor in a programming course. Answer in at most two sentences.';

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const conversation: Message[] = [{ role: 'system', content: SYSTEM_PROMPT }];

async function streamFromOllama(userText: string): Promise<void> {
  conversation.push({ role: 'user', content: userText });

  const stream = await client.chat({
    model: MODEL,
    messages: conversation,
    stream: true,
    options: { num_predict: MAX_TOKENS, temperature: TEMPERATURE },
  });

  let reply = '';
  for await (const chunk of stream) {
    output.write(chunk.message.content);
    reply += chunk.message.content;
  }

  conversation.push({ role: 'assistant', content: reply });
}

const terminal = createInterface({ input, output });
console.log(`Chat with ${MODEL}. Type "${EXIT_COMMAND}" to quit.`);
const showPrompt = () => output.write('You: ');
showPrompt();

for await (const line of terminal) {
  const userText = line.trim();
  if (userText === EXIT_COMMAND) break;
  if (userText) {
    output.write('Ollama: ');
    await streamFromOllama(userText);
    output.write('\n');
  }
  showPrompt();
}

terminal.close();
