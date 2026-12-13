import type { SystemOneModel } from '../adapters/system-one-model.ts';
import { formatAthleteInformation } from '../schema.ts';
import { MEAL_PLAN_CRITERIA } from './criteria.ts';
import type { Grader } from './grader.ts';

const QUALITY_QUESTION = `How well does the meal plan meet these criteria?

${MEAL_PLAN_CRITERIA}`;
// Ten ordered levels, so the answer lines up with the frontier grader's 1-10 scale.
const QUALITY_LEVELS = [
  'not a meal plan for this athlete',
  'a vague eating advice with no plan',
  'a rough plan missing most required details',
  'a plan missing several required details',
  'a plan with some details, but breaks the restrictions or the goal',
  'a usable plan missing two required details',
  'a usable plan missing one required detail',
  'a complete plan with small inaccuracies',
  'a complete, accurate plan with a trivial issue',
  'a complete, accurate plan that meets every criterion',
];

// Compared with the frontier graders on quality, cost and speed in the lesson 11 README:
// "Frontier vs System One: quality, cost and speed".
export function createSystemOneGrader(model: SystemOneModel): Grader {
  return {
    name: 'system-one',
    instance: model.instance,
    grade: async (testCase, output) => {
      const state = { athlete_information: formatAthleteInformation(testCase), meal_plan: output };
      const level = await model.score(state, QUALITY_QUESTION, QUALITY_LEVELS);
      return { grader: 'system-one', score: level + 1 }; // levels are numbered from 0
    },
  };
}
