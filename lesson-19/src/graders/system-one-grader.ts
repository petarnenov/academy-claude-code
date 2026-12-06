import type { SystemOneModel } from '../adapters/system-one-model.ts';
import { classificationCriteria } from './criteria.ts';
import type { Grader } from './grader.ts';

const MAX_SCORE = 10;
// Three ordered levels; the answer (0 to 2) is scaled to 0-10.
const ANSWER_LEVELS = [
  'the wrong sentiment, or no sentiment',
  'the correct sentiment with extra text or formatting',
  'exactly the correct sentiment word',
];

// Compared with the frontier graders on quality, cost and speed in the lesson 11 README:
// "Frontier vs System One: quality, cost and speed".
export function createSystemOneGrader(model: SystemOneModel): Grader {
  return {
    name: 'system-one',
    instance: model.instance,
    grade: async (testCase, output) => {
      const state = { tweet: testCase.tweet, answer: output };
      const question = `How well does the answer meet these criteria?\n\n${classificationCriteria(testCase)}`;
      const level = await model.score(state, question, ANSWER_LEVELS);
      return { grader: 'system-one', score: (MAX_SCORE * level) / (ANSWER_LEVELS.length - 1) };
    },
  };
}
