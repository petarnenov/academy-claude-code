import { score, TypeSafeClient } from '@typesafe-ai/sdk';
import type { SystemOneModel } from './system-one-model.ts';

const QUESTION_KEY = 'question';

export function createJevAdapter(model = 'jev-latest'): SystemOneModel {
  const client = new TypeSafeClient();

  return {
    instance: `TypeSafe ${model}`,

    async score(state, question, levels) {
      const reply = await client.systemOne({
        model,
        state,
        questions: { [QUESTION_KEY]: score(question, levels) },
      });
      return reply.answers[QUESTION_KEY].score;
    },
  };
}

// Jev is optional: without TYPESAFE_API_KEY the eval runs without a System One grader.
export const jevFromEnv = (): SystemOneModel | undefined =>
  process.env.TYPESAFE_API_KEY ? createJevAdapter() : undefined;
