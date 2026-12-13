import type { FrontierModel } from '../adapters/frontier-model.ts';
import type { TestCase } from '../schema.ts';
import { classificationCriteria } from './criteria.ts';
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
  return `Evaluate an AI's answer to a sentiment classification task.

<tweet>
${testCase.tweet}
</tweet>
<answer>
${output}
</answer>

${classificationCriteria(testCase)}

List 1-3 strengths and 1-3 weaknesses, explain your reasoning briefly, then give a score from 1 to 10:
10 for exactly the correct word, 1 for the wrong sentiment.`;
}
