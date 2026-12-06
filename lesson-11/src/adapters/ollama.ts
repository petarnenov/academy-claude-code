import { Ollama } from 'ollama';
import { z } from 'zod';
import { ModelGradeSchema } from '../schema.ts';
import type { FrontierModel } from './frontier-model.ts';

interface OllamaOptions {
  model?: string;
  temperature?: number;
}

const MAX_TOKENS = 4000;
const GRADE_JSON_SCHEMA = z.toJSONSchema(ModelGradeSchema);
// Ollama Cloud does not enforce `format` for gpt-oss (see lesson 8), so the schema is also
// spelled out in the prompt and every grade is validated.
const JSON_INSTRUCTION = `Respond only with JSON that matches this schema: ${JSON.stringify(GRADE_JSON_SCHEMA)}`;

export function createOllamaAdapter({ model = 'gpt-oss:120b-cloud', temperature = 0.2 }: OllamaOptions = {}): FrontierModel {
  const client = new Ollama({
    host: 'https://ollama.com',
    headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
  });
  const options = { num_predict: MAX_TOKENS, temperature };

  return {
    instance: `${model} (temperature: ${temperature})`,

    async complete(prompt) {
      const reply = await client.chat({ model, messages: [{ role: 'user', content: prompt }], options });
      return reply.message.content;
    },

    async grade(graderPrompt) {
      const reply = await client.chat({
        model,
        messages: [{ role: 'user', content: `${graderPrompt}\n\n${JSON_INSTRUCTION}` }],
        format: GRADE_JSON_SCHEMA,
        options,
      });
      return ModelGradeSchema.parse(JSON.parse(reply.message.content));
    },
  };
}
