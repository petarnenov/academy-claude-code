import { score, TypeSafeClient } from '@typesafe-ai/sdk';
import type { Grader } from './grader.ts';

const JEV_MODEL = 'jev-latest';
const QUALITY_QUESTION = 'How well does the solution solve the task in the expected format?';
// Ten ordered levels, so Jev's answer lines up with the model grader's 1-10 scale.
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

export const isJevEnabled = (): boolean => Boolean(process.env.TYPESAFE_API_KEY);

let client: TypeSafeClient | undefined;
// Created on first use, after the entry script has loaded TYPESAFE_API_KEY from .env.
const typeSafe = (): TypeSafeClient => (client ??= new TypeSafeClient());

export const jevGrader: Grader = {
  name: 'jev',
  grade: async (testCase, output) => {
    const reply = await typeSafe().systemOne({
      model: JEV_MODEL,
      state: { task: testCase.task, expected_format: testCase.format, solution: output },
      questions: { quality: score(QUALITY_QUESTION, QUALITY_LEVELS) },
    });
    return { grader: 'jev', score: reply.answers.quality.score + 1 }; // levels are numbered from 0
  },
};
