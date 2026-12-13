import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { ModelGradeSchema } from '../schema.ts';
import type { FrontierModel } from './frontier-model.ts';

type Effort = NonNullable<Anthropic.OutputConfig['effort']>;

interface ClaudeOptions {
  model?: string;
  effort?: Effort;
}

const MAX_TOKENS = 4000;

export function createClaudeAdapter({ model = 'claude-haiku-5-5', effort = 'medium' }: ClaudeOptions = {}): FrontierModel {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  return {
    instance: `${model} (effort: ${effort})`,

    async complete(prompt) {
      const reply = await client.messages.create({
        model,
        max_tokens: MAX_TOKENS,
        output_config: { effort },
        messages: [{ role: 'user', content: prompt }],
      });
      return reply.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('');
    },

    async grade(graderPrompt) {
      const reply = await client.messages.parse({
        model,
        max_tokens: MAX_TOKENS,
        output_config: { effort, format: zodOutputFormat(ModelGradeSchema) },
        messages: [{ role: 'user', content: graderPrompt }],
      });
      if (!reply.parsed_output) throw new Error(`Grader gave no structured answer, stop reason: ${reply.stop_reason}`);
      return reply.parsed_output;
    },
  };
}
