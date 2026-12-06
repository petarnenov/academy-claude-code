import type { TestCase } from '../schema.ts';

export type GraderName = 'code' | 'model' | 'jev';

export interface Grade {
  grader: GraderName;
  score: number; // 0-10
  reasoning?: string;
}

export interface Grader {
  name: GraderName;
  grade(testCase: TestCase, output: string): Promise<Grade>;
}
