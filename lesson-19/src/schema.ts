import { z } from 'zod';

export const SentimentSchema = z.enum(['Positive', 'Negative']);
export type Sentiment = z.infer<typeof SentimentSchema>;

export const TestCaseSchema = z.object({
  tweet: z.string().describe('The tweet to classify'),
  sentiment: SentimentSchema.describe('What the author really feels; never shown to the prompt'),
  trap: z.string().describe('Why the tweet is easy to misread, such as sarcasm, or "none"'),
});
export type TestCase = z.infer<typeof TestCaseSchema>;

export const describeTestCase = ({ tweet }: TestCase): string => tweet;

export const DatasetSchema = z.object({ testCases: z.array(TestCaseSchema) });

export const ModelGradeSchema = z.object({
  strengths: z.array(z.string()).describe('1-3 key strengths'),
  weaknesses: z.array(z.string()).describe('1-3 key areas for improvement'),
  reasoning: z.string().describe('A concise explanation of the assessment'),
  score: z.number().int().min(1).max(10),
});
export type ModelGrade = z.infer<typeof ModelGradeSchema>;
