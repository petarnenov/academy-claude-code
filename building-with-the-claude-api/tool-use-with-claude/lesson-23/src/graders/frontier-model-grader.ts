import type { FrontierModel } from '../adapters/frontier-model.ts';
import type { TestCase } from '../schema.ts';
import { answerCriteria } from './criteria.ts';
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
  return `Evaluate an AI assistant's answer to a user's request.

<request>
${testCase.question}
</request>
<answer>
${output}
</answer>

${answerCriteria(testCase)}

List 1-3 strengths and 1-3 weaknesses, explain your reasoning briefly, then give a score from 1 to 10:
10 when the answer is correct and the task is done, 1 when it is wrong or claims something false.`;
}
