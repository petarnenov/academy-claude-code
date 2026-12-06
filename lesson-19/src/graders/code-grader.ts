import type { Grader } from './grader.ts';

const CORRECT = 10;
const WRONG = 0;

// The dataset has the real sentiment, so the code grader is exact: the answer must be that label.
export const codeGrader: Grader = {
  name: 'code',
  instance: 'exact match with the labeled sentiment',
  grade: async (testCase, output) => ({
    grader: 'code',
    score: output.trim() === testCase.sentiment ? CORRECT : WRONG,
  }),
};
