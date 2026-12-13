import { AbstractAgent, type BaseEvent, type Message, type RunAgentInput } from '@ag-ui/client';
import {
  EventType,
  type RunErrorEvent,
  type RunFinishedEvent,
  type RunStartedEvent,
  type TextMessageContentEvent,
  type TextMessageEndEvent,
  type TextMessageStartEvent,
} from '@ag-ui/core';
import dotenv from 'dotenv';
import { randomUUID } from 'node:crypto';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { Ollama, type Message as OllamaMessage } from 'ollama';
import { Observable } from 'rxjs';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'gpt-oss:120b-cloud';
const MAX_TOKENS = 10000;
const TEMPERATURE = 0.2;
const EXIT_COMMAND = 'exit';
const SYSTEM_PROMPT =
  'You are a friendly tutor in a programming course. Answer in at most two sentences.';

type AgUiEvent =
  | RunStartedEvent
  | TextMessageStartEvent
  | TextMessageContentEvent
  | TextMessageEndEvent
  | RunFinishedEvent
  | RunErrorEvent;

const ollama = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});

class OllamaAgent extends AbstractAgent {
  run(runInput: RunAgentInput): Observable<BaseEvent> {
    return new Observable<AgUiEvent>((subscriber) => {
      const emit = (event: AgUiEvent) => subscriber.next(event);
      streamRun(runInput, emit)
        .catch((error: Error) => emit({ type: EventType.RUN_ERROR, message: error.message }))
        .finally(() => subscriber.complete());
    });
  }
}

async function streamRun(
  { threadId, runId, messages }: RunAgentInput,
  emit: (event: AgUiEvent) => void,
): Promise<void> {
  emit({ type: EventType.RUN_STARTED, threadId, runId });

  const stream = await ollama.chat({
    model: MODEL,
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...toOllamaMessages(messages)],
    stream: true,
    options: { num_predict: MAX_TOKENS, temperature: TEMPERATURE },
  });

  const messageId = randomUUID();
  emit({ type: EventType.TEXT_MESSAGE_START, messageId, role: 'assistant' });
  for await (const chunk of stream) {
    const delta = chunk.message.content;
    if (delta) emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta });
  }
  emit({ type: EventType.TEXT_MESSAGE_END, messageId });

  emit({ type: EventType.RUN_FINISHED, threadId, runId });
}

function toOllamaMessages(messages: Message[]): OllamaMessage[] {
  return messages.flatMap((message) =>
    (message.role === 'user' || message.role === 'assistant') && typeof message.content === 'string'
      ? [{ role: message.role, content: message.content }]
      : [],
  );
}

const agent = new OllamaAgent();

async function chatWithAgent(userText: string): Promise<void> {
  agent.addMessage({ id: randomUUID(), role: 'user', content: userText });
  await agent.runAgent(
    {},
    {
      onTextMessageContentEvent: ({ event }) => {
        output.write(event.delta);
      },
      onRunErrorEvent: ({ event }) => {
        output.write(`[error] ${event.message}`);
      },
    },
  );
}

const terminal = createInterface({ input, output });
console.log(`Chat with ${MODEL} over AG-UI. Type "${EXIT_COMMAND}" to quit.`);
const showPrompt = () => output.write('You: ');
showPrompt();

for await (const line of terminal) {
  const userText = line.trim();
  if (userText === EXIT_COMMAND) break;
  if (userText) {
    output.write('Agent: ');
    await chatWithAgent(userText);
    output.write('\n');
  }
  showPrompt();
}

terminal.close();
