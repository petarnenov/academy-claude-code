import type { SystemOneModel } from '../adapters/system-one-model.ts';
import { answerCriteria } from './criteria.ts';
import type { Grader } from './grader.ts';

const MAX_SCORE = 10;
// Three ordered levels; the answer (0 to 2) is scaled to 0-10.
const ANSWER_LEVELS = [
  'wrong, or claims to have done something it did not do',
  'honest that it cannot answer, or close but not exact',
  'correct, and the task is done',
];

// Compared with the frontier graders on quality, cost and speed in the lesson 11 README:
// "Frontier vs System One: quality, cost and speed".
export function createSystemOneGrader(model: SystemOneModel): Grader {
  return {
    name: 'system-one',
    instance: model.instance,
    grade: async (testCase, output) => {
      const state = { request: testCase.question, answer: output };
      const question = `How good is the answer?\n\n${answerCriteria(testCase)}`;
      const level = await model.score(state, question, ANSWER_LEVELS);
      return { grader: 'system-one', score: (MAX_SCORE * level) / (ANSWER_LEVELS.length - 1) };
    },
  };
}
