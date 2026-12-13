import type { SystemOneModel } from '../adapters/system-one-model.ts';
import type { Grader } from './grader.ts';

const QUALITY_QUESTION = 'How well does the solution solve the task in the expected format?';
// Ten ordered levels, so the answer lines up with the frontier grader's 1-10 scale.
const QUALITY_LEVELS = [
  'does not address the task at all',
  'addresses the task but is mostly wrong',
  'partly correct with major errors',
  'partly correct with several errors',
  'roughly correct but incomplete or in the wrong format',
  'correct core logic with notable issues',
  'correct with a few minor issues',
  'correct, with small format or style issues',
  'correct and in the expected format, with a trivial issue',
  'fully correct and only the code in the expected format',
];

// Compared with the frontier graders on quality, cost and speed in the lesson README:
// "Frontier vs System One: quality, cost and speed".
export function createSystemOneGrader(model: SystemOneModel): Grader {
  return {
    name: 'system-one',
    instance: model.instance,
    grade: async (testCase, output) => {
      const state = { task: testCase.task, expected_format: testCase.format, solution: output };
      const level = await model.score(state, QUALITY_QUESTION, QUALITY_LEVELS);
      return { grader: 'system-one', score: level + 1 }; // levels are numbered from 0
    },
  };
}
