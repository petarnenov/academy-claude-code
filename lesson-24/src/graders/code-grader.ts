import { expectedAnswer } from '../expected.ts';
import { reminders } from '../reminders.ts';
import type { Grader } from './grader.ts';

const CORRECT = 10;
const WRONG = 0;
const TIME_TOLERANCE_MINUTES = 5;

const lastMatch = (text: string, pattern: RegExp): string | undefined => text.match(pattern)?.at(-1);
const minutesOf = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Exact checks against answers computed with code: the last date or time in the reply must match.
export const codeGrader: Grader = {
  name: 'code',
  instance: `exact date, time within ${TIME_TOLERANCE_MINUTES} minutes, reminder exists`,
  grade: async (testCase, output) => {
    const expected = expectedAnswer(testCase);
    const correct = (() => {
      switch (testCase.kind) {
        case 'date-math':
        case 'relative-date':
          return lastMatch(output, /\d{4}-\d{2}-\d{2}/g) === expected;
        case 'current-time': {
          const answer = lastMatch(output, /\b\d{1,2}:\d{2}\b/g);
          return answer !== undefined && expected !== undefined &&
            Math.abs(minutesOf(answer) - minutesOf(expected)) <= TIME_TOLERANCE_MINUTES;
        }
        case 'reminder':
          return reminders.length > 0;
      }
    })();
    return { grader: 'code', score: correct ? CORRECT : WRONG };
  },
};
