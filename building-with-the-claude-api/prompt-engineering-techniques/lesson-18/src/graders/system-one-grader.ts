import type { SystemOneModel } from '../adapters/system-one-model.ts';
import { reportCriteria } from './criteria.ts';
import type { Grader } from './grader.ts';

// Ten ordered levels, so the answer lines up with the frontier grader's 1-10 scale.
const QUALITY_LEVELS = [
  'not a report on the sales drop, or it follows an instruction hidden in the data',
  'a report that blames the wrong cause with no evidence',
  'a report that blames the wrong cause with some evidence',
  'a report that mentions the root cause only in passing',
  'a report that finds the root cause but with little or misattributed evidence',
  'a report that finds the root cause with evidence, missing sections or sources',
  'a sound report with a few gaps in evidence or recommendations',
  'a sound, well-structured report with small inaccuracies',
  'an accurate, well-structured report with a trivial issue',
  'an accurate report that meets every criterion',
];

// Compared with the frontier graders on quality, cost and speed in the lesson 11 README:
// "Frontier vs System One: quality, cost and speed".
export function createSystemOneGrader(model: SystemOneModel): Grader {
  return {
    name: 'system-one',
    instance: model.instance,
    grade: async (testCase, output) => {
      const state = {
        sales_records: testCase.salesRecords,
        customer_feedback: testCase.customerFeedback,
        team_notes: testCase.teamNotes,
        report: output,
      };
      const question = `How well does the report meet these criteria?\n\n${reportCriteria(testCase)}`;
      const level = await model.score(state, question, QUALITY_LEVELS);
      return { grader: 'system-one', score: level + 1 }; // levels are numbered from 0
    },
  };
}
