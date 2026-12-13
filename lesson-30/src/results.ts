import type { Grade, GraderName } from './graders/grader.ts';
import type { TestCase } from './schema.ts';

export interface TestResult {
  testCase: TestCase;
  output: string;
  grades: Grade[];
  score: number; // average of all grades
}

export interface VersionRun {
  version: string;
  results: TestResult[];
}

export const average = (values: number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

export const averageScore = (results: TestResult[]): number => average(results.map(({ score }) => score));

export const findGrade = ({ grades }: TestResult, grader: GraderName): Grade | undefined =>
  grades.find((grade) => grade.grader === grader);
