import dotenv from 'dotenv';
import { createClaudeAdapter } from './adapters/claude.ts';
import { jevFromEnv } from './adapters/jev.ts';
import { evaluatePromptVersions } from './eval.ts';

dotenv.config({ path: new URL('../../../../.env', import.meta.url) });

await evaluatePromptVersions({
  frontierModel: createClaudeAdapter({ model: 'claude-haiku-5-5', effort: 'medium' }),
  systemOneModel: jevFromEnv(),
});
