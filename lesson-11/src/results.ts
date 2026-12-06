import type { ModelGrade, TestCase } from './schema.ts';

export interface TestResult {
  testCase: TestCase;
  output: string;
  modelGrade: ModelGrade;
  syntaxScore: number;
  score: number;
}

export interface VersionRun {
  version: string;
  results: TestResult[];
}

export const averageScore = (results: TestResult[]): number =>
  results.reduce((sum, result) => sum + result.score, 0) / results.length;
