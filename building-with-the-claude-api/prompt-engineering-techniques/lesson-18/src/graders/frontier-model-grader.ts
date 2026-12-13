import type { FrontierModel } from '../adapters/frontier-model.ts';
import type { TestCase } from '../schema.ts';
import { reportCriteria } from './criteria.ts';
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
  return `You are an experienced sales analyst. Evaluate this AI-generated decision report on why
sales of ${testCase.product} dropped by 30%.

<sales_records>
${testCase.salesRecords}
</sales_records>
<customer_feedback>
${testCase.customerFeedback}
</customer_feedback>
<team_notes>
${testCase.teamNotes}
</team_notes>

<report>
${output}
</report>

${reportCriteria(testCase)}

List 1-3 strengths and 1-3 weaknesses, explain your reasoning briefly, then give a score from 1 to 10
for how well the report meets these criteria.`;
}
