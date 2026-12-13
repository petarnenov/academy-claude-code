import { addDays, formatDate, formatTime, nextWeekday } from './clock.ts';
import type { TestCase } from './schema.ts';

// The correct answer, computed with code at grading time. A reminder has none: it is correct only
// when a reminder exists in the system.
export function expectedAnswer(testCase: TestCase, now = new Date()): string | undefined {
  switch (testCase.kind) {
    case 'date-math':
      return testCase.expectedDate;
    case 'relative-date': {
      const start = testCase.weekday === undefined ? now : nextWeekday(now, testCase.weekday);
      return formatDate(addDays(start, testCase.plusDays));
    }
    case 'current-time':
      return formatTime(now);
    case 'reminder':
      return undefined;
  }
}
