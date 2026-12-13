import type { TestCase } from '../schema.ts';

export type GraderName = 'code' | 'frontier' | 'system-one';

export interface Grade {
  grader: GraderName;
  score: number; // 0-10
  reasoning?: string;
}

export interface Grader {
  name: GraderName;
  instance: string; // what does the grading, shown in the terminal
  grade(testCase: TestCase, output: string): Promise<Grade>;
}
