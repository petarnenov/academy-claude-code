import dotenv from 'dotenv';
import { Ollama } from 'ollama';
import { z } from 'zod';
import { evaluatePromptVersions, type EvalModel } from './eval.ts';
import { ModelGradeSchema, type ModelGrade } from './schema.ts';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const MODEL = 'gpt-oss:120b-cloud';
const MAX_TOKENS = 4000;
const TEMPERATURE = 0.2;
const GRADE_JSON_SCHEMA = z.toJSONSchema(ModelGradeSchema);
// Ollama Cloud does not enforce `format` for gpt-oss (see lesson 8), so the schema is also
// spelled out in the prompt and every grade is validated.
const JSON_INSTRUCTION = `Respond only with JSON that matches this schema: ${JSON.stringify(GRADE_JSON_SCHEMA)}`;

const client = new Ollama({
  host: 'https://ollama.com',
  headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
});
const options = { num_predict: MAX_TOKENS, temperature: TEMPERATURE };

async function complete(prompt: string): Promise<string> {
  const reply = await client.chat({ model: MODEL, messages: [{ role: 'user', content: prompt }], options });
  return reply.message.content;
}

async function grade(graderPrompt: string): Promise<ModelGrade> {
  const reply = await client.chat({
    model: MODEL,
    messages: [{ role: 'user', content: `${graderPrompt}\n\n${JSON_INSTRUCTION}` }],
    format: GRADE_JSON_SCHEMA,
    options,
  });
  return ModelGradeSchema.parse(JSON.parse(reply.message.content));
}

const ollama: EvalModel = { name: MODEL, complete, grade };
await evaluatePromptVersions(ollama);
