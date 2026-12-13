import { z } from 'zod';

const DateMathCase = z.object({
  kind: z.literal('date-math'),
  question: z.string(),
  expectedDate: z.string().describe('YYYY-MM-DD'),
});
// A date relative to today: the next given weekday after today, plus some days.
const RelativeDateCase = z.object({
  kind: z.literal('relative-date'),
  question: z.string(),
  weekday: z.number().int().min(0).max(6).optional().describe('0 = Sunday; omit to count from today'),
  plusDays: z.number().int(),
});
const CurrentTimeCase = z.object({ kind: z.literal('current-time'), question: z.string() });
const ReminderCase = z.object({ kind: z.literal('reminder'), question: z.string() });

export const TestCaseSchema = z.discriminatedUnion('kind', [DateMathCase, RelativeDateCase, CurrentTimeCase, ReminderCase]);
export type TestCase = z.infer<typeof TestCaseSchema>;

export const describeTestCase = ({ kind, question }: TestCase): string => `${kind}: ${question}`;

export const ModelGradeSchema = z.object({
  strengths: z.array(z.string()).describe('1-3 key strengths'),
  weaknesses: z.array(z.string()).describe('1-3 key areas for improvement'),
  reasoning: z.string().describe('A concise explanation of the assessment'),
  score: z.number().int().min(1).max(10),
});
export type ModelGrade = z.infer<typeof ModelGradeSchema>;
