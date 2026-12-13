import type { Grader } from './grader.ts';

const MAX_SCORE = 10;

// Elements a meal plan must contain that a regular expression can find.
const REQUIRED_ELEMENTS: Record<string, RegExp> = {
  calories: /\d[\d,.]*\s*(k?cal|calories)/i,
  macros: /protein[^\n]*\d+\s*g|\d+\s*g[^\n]*protein/i,
  grams: /\d+\s*g\b[\s\S]*\d+\s*g\b[\s\S]*\d+\s*g\b/i,
  timing: /\b\d{1,2}[:.]\d{2}\b|\b\d{1,2}\s*(am|pm)\b/i,
};

export const codeGrader: Grader = {
  name: 'code',
  instance: `required elements check (${Object.keys(REQUIRED_ELEMENTS).join(', ')})`,
  grade: async (_testCase, output) => {
    const found = Object.values(REQUIRED_ELEMENTS).filter((pattern) => pattern.test(output)).length;
    return { grader: 'code', score: (MAX_SCORE * found) / Object.keys(REQUIRED_ELEMENTS).length };
  },
};
