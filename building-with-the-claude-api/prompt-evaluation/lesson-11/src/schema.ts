import { z } from 'zod';

export const OutputFormatSchema = z.enum(['javascript', 'json', 'regex']);
export type OutputFormat = z.infer<typeof OutputFormatSchema>;

export const TestCaseSchema = z.object({
  task: z.string().describe('A short coding task for an AWS use case'),
  format: OutputFormatSchema.describe('The kind of output that solves the task'),
});
export type TestCase = z.infer<typeof TestCaseSchema>;

export const DatasetSchema = z.object({ testCases: z.array(TestCaseSchema) });

export const ModelGradeSchema = z.object({
  strengths: z.array(z.string()).describe('1-3 key strengths'),
  weaknesses: z.array(z.string()).describe('1-3 key areas for improvement'),
  reasoning: z.string().describe('A concise explanation of the assessment'),
  score: z.number().int().min(1).max(10),
});
export type ModelGrade = z.infer<typeof ModelGradeSchema>;
