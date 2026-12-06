import type { FrontierModel } from '../adapters/frontier-model.ts';
import { formatAthleteInformation, type TestCase } from '../schema.ts';
import { MEAL_PLAN_CRITERIA } from './criteria.ts';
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
  return `You are an expert sports nutritionist. Evaluate this AI-generated one-day meal plan.

<athlete_information>
${formatAthleteInformation(testCase)}
</athlete_information>
<meal_plan>
${output}
</meal_plan>

${MEAL_PLAN_CRITERIA}

List 1-3 strengths and 1-3 weaknesses, explain your reasoning briefly, then give a score from 1 to 10
for how well the meal plan meets these criteria.`;
}
