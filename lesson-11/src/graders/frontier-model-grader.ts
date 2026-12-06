import type { FrontierModel } from '../adapters/frontier-model.ts';
import type { TestCase } from '../schema.ts';
import type { Grader } from './grader.ts';

export function createFrontierModelGrader(model: FrontierModel): Grader {
  return {
    name: 'frontier',
    instance: model.instance,
    grade: async (testCase, output) => {
      const { score, reasoning } = await model.grade(buildGraderPrompt(testCase, output));
      return { grader: 'frontier', score, reasoning };
    },
  };
}

function buildGraderPrompt(testCase: TestCase, output: string): string {
  return `You are an expert code reviewer. Evaluate this AI-generated solution.

<task>${testCase.task}</task>
<expected_format>${testCase.format}</expected_format>
<solution>${output}</solution>

List 1-3 strengths and 1-3 weaknesses, explain your reasoning briefly, then give a score from 1 to 10
for how well the solution follows the task and the expected format.`;
}
