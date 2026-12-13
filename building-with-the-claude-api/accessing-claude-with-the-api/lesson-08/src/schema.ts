import { z } from 'zod';

export const TutorAnswerSchema = z.object({
  answer: z.string().describe('The answer in at most two sentences'),
  keyTerms: z.array(z.string()).describe('Programming terms the answer relies on'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
});

export type TutorAnswer = z.infer<typeof TutorAnswerSchema>;

export const SYSTEM_PROMPT =
  'You are a friendly tutor in a programming course. Answer in at most two sentences, ' +
  'list the key programming terms the answer uses and rate how difficult the question is.';

export const formatAnswer = (answer: TutorAnswer): string => JSON.stringify(answer, null, 2);
