import { z } from 'zod';

export const TestCaseSchema = z.object({
  height: z.number().describe("Athlete's height in cm"),
  weight: z.number().describe("Athlete's weight in kg"),
  goal: z.string().describe('Goal of the athlete'),
  restrictions: z.string().describe('Dietary restrictions of the athlete'),
});
export type TestCase = z.infer<typeof TestCaseSchema>;

export const describeTestCase = ({ goal, restrictions }: TestCase): string => `${goal}; ${restrictions}`;

export const formatAthleteInformation = ({ height, weight, goal, restrictions }: TestCase): string =>
  `- Height: ${height} cm
- Weight: ${weight} kg
- Goal: ${goal}
- Dietary restrictions: ${restrictions}`;

export const DatasetSchema = z.object({ testCases: z.array(TestCaseSchema) });

export const ModelGradeSchema = z.object({
  strengths: z.array(z.string()).describe('1-3 key strengths'),
  weaknesses: z.array(z.string()).describe('1-3 key areas for improvement'),
  reasoning: z.string().describe('A concise explanation of the assessment'),
  score: z.number().int().min(1).max(10),
});
export type ModelGrade = z.infer<typeof ModelGradeSchema>;
