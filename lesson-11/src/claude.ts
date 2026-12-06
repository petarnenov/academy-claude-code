import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import dotenv from 'dotenv';
import { evaluatePromptVersions, type EvalModel } from './eval.ts';
import { ModelGradeSchema, type ModelGrade } from './schema.ts';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 4000;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function complete(prompt: string): Promise<string> {
  const reply = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });
  return reply.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('');
}

async function grade(graderPrompt: string): Promise<ModelGrade> {
  const reply = await client.messages.parse({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: graderPrompt }],
    output_config: { format: zodOutputFormat(ModelGradeSchema) },
  });
  if (!reply.parsed_output) throw new Error(`Grader gave no structured answer, stop reason: ${reply.stop_reason}`);
  return reply.parsed_output;
}

const claude: EvalModel = { name: MODEL, complete, grade };
await evaluatePromptVersions(claude);
