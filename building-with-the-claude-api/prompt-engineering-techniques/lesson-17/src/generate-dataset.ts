import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import dotenv from 'dotenv';
import { writeFile } from 'node:fs/promises';
import { DATASET_URL } from './eval.ts';
import { DatasetSchema } from './schema.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 4000;
const TEST_CASE_COUNT = 4;
const DATASET_PROMPT = `Generate an evaluation dataset for a prompt that writes a compact, concise
one-day meal plan for a single athlete. Each test case describes one athlete: height in cm,
weight in kg, their goal and their dietary restrictions.

* Vary the sports, goals (gain, lose or keep weight, endurance, power) and body sizes
* Vary the restrictions: include allergies, a vegan or religious diet, and "none"
* Make at least one case tricky, such as two restrictions together or a tight budget

Generate ${TEST_CASE_COUNT} test cases.`;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const reply = await client.messages.parse({
  model: MODEL,
  max_tokens: MAX_TOKENS,
  messages: [{ role: 'user', content: DATASET_PROMPT }],
  output_config: { format: zodOutputFormat(DatasetSchema) },
});
if (!reply.parsed_output) throw new Error(`No dataset generated, stop reason: ${reply.stop_reason}`);

await writeFile(DATASET_URL, `${JSON.stringify(reply.parsed_output.testCases, null, 2)}\n`);
console.log(`Wrote ${reply.parsed_output.testCases.length} test cases to dataset.json`);
