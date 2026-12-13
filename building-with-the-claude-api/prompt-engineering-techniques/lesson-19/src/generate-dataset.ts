import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import dotenv from 'dotenv';
import { writeFile } from 'node:fs/promises';
import { DATASET_URL } from './eval.ts';
import { DatasetSchema } from './schema.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 16000;
const TEST_CASE_COUNT = 12;
// The labeling rule is written here for the generator and the dataset, but never in the prompt:
// the prompt versions can only learn it from examples.
const DATASET_PROMPT = `Generate an evaluation dataset for a prompt that classifies tweets about the
airline SkyWay as Positive or Negative. The airline labels tweets with a house rule:

* Negative: the tweet reports any problem with SkyWay's service (a delay, lost luggage, a rude
  agent, a cramped seat, a bad meal...), even when it is polite, grateful or praises other things
* Positive: the tweet reports no problem, even when it uses negative words about fears or
  expectations that did not come true

Each test case is one tweet, its label under the house rule, and the trap that makes it easy to
misread. Make most tweets mixed and hard to label: enthusiastic praise with a small problem mentioned in
passing (the house rule still makes them Negative), or worry that turned out fine. Add a few sarcastic ones and two plain ones with the trap "none". Balance Positive and
Negative. Do not reuse lost bags, three-hour delays or cramped seats as the main problem.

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
