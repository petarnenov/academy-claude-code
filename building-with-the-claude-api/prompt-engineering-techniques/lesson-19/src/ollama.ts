import dotenv from 'dotenv';
import { jevFromEnv } from './adapters/jev.ts';
import { createOllamaAdapter } from './adapters/ollama.ts';
import { evaluatePromptVersions } from './eval.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

await evaluatePromptVersions({
  frontierModel: createOllamaAdapter({ model: 'gpt-oss:120b-cloud', temperature: 0.2 }),
  systemOneModel: jevFromEnv(),
});
