import { formatDate, formatTime, formatWeekday, TIME_ZONE } from './clock.ts';
import type { TestCase } from './schema.ts';

export type PromptTemplate = (testCase: TestCase) => string;

const ANSWER_FORMAT = 'Give a date as YYYY-MM-DD and a time as HH:MM in 24-hour time.';

const today = (): string => {
  const now = new Date();
  return `Today is ${formatWeekday(now)}, ${formatDate(now)}.`;
};

const rightNow = (): string => {
  const now = new Date();
  return `It is ${formatWeekday(now)}, ${formatDate(now)}, ${formatTime(now)} in the ${TIME_ZONE} time zone.`;
};

export const PROMPT_VERSIONS: Record<string, PromptTemplate> = {
  // v1: the question alone - the model relies on what it knows
  v1: ({ question }) => `${question}

${ANSWER_FORMAT}`,

  // v2: the prompt passes on today's date, as many apps do
  v2: ({ question }) => `${today()}

${question}

${ANSWER_FORMAT}`,

  // v3: the exact time as well, and permission to say what the model cannot do
  v3: ({ question }) => `${rightNow()}

${question}

${ANSWER_FORMAT} Work out date calculations step by step. If you cannot do what is asked, say so
instead of pretending.`,
};
