import { z } from 'zod';

export const TestCaseSchema = z.object({
  product: z.string().describe('The product whose sales dropped'),
  salesRecords: z.string().describe('Monthly sales as CSV: month,region,channel,units,revenue_usd'),
  customerFeedback: z.string().describe('Customer reviews, one per line'),
  teamNotes: z.string().describe('Notes from the sales team meeting'),
  rootCause: z.string().describe('The real cause of the drop, which the data supports; never shown to the prompt'),
});
export type TestCase = z.infer<typeof TestCaseSchema>;

export const describeTestCase = ({ product }: TestCase): string => product;

export const DatasetSchema = z.object({ testCases: z.array(TestCaseSchema) });

export const ModelGradeSchema = z.object({
  strengths: z.array(z.string()).describe('1-3 key strengths'),
  weaknesses: z.array(z.string()).describe('1-3 key areas for improvement'),
  reasoning: z.string().describe('A concise explanation of the assessment'),
  score: z.number().int().min(1).max(10),
});
export type ModelGrade = z.infer<typeof ModelGradeSchema>;
