import type { ModelGrade, TestCase } from '../schema.ts';
import type { Grader } from './grader.ts';

export type GradeWithModel = (graderPrompt: string) => Promise<ModelGrade>;

export function createModelGrader(gradeWithModel: GradeWithModel): Grader {
  return {
    name: 'model',
    grade: async (testCase, output) => {
      const { score, reasoning } = await gradeWithModel(buildGraderPrompt(testCase, output));
      return { grader: 'model', score, reasoning };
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
