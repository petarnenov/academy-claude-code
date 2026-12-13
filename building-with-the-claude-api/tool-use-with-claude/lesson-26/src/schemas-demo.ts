import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { TOOL_SCHEMAS } from './tools/index.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

const MODEL = 'claude-haiku-5-5';

// Prints the tool specifications, then asks the API to count tokens with and without them: the API
// rejects a malformed schema, and the difference is what the tools add to every request.
console.log(JSON.stringify(TOOL_SCHEMAS, null, 2));

const client = new Anthropic();
const messages: Anthropic.MessageParam[] = [{ role: 'user', content: 'What time is it?' }];
const [withoutTools, withTools] = await Promise.all([
  client.messages.countTokens({ model: MODEL, messages }),
  client.messages.countTokens({ model: MODEL, messages, tools: TOOL_SCHEMAS }),
]);
console.log(`\nThe API accepted ${TOOL_SCHEMAS.length} tool schemas. Input tokens for "${messages[0]?.content}" with ${MODEL}:`);
console.log(`  without tools: ${withoutTools.input_tokens}`);
console.log(`  with tools:    ${withTools.input_tokens} (+${withTools.input_tokens - withoutTools.input_tokens})`);
