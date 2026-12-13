import type { Grader } from './grader.ts';

const MAX_SCORE = 10;
const MIN_WORDS = 150;
const MAX_WORDS = 700; // about one page

const SECTIONS = ['summary', 'evidence', 'root cause', 'recommendation'];
const SOURCES = ['sales record', 'customer feedback', 'team note'];

// Checks that need no judgment: the report's shape, its length and whether it cites each source.
const CHECKS: Record<string, (report: string) => boolean> = {
  sections: (report) => SECTIONS.every((section) => report.toLowerCase().includes(section)),
  length: (report) => {
    const words = report.split(/\s+/).filter(Boolean).length;
    return words >= MIN_WORDS && words <= MAX_WORDS;
  },
  sources: (report) => SOURCES.every((source) => report.toLowerCase().includes(source)),
};

export const codeGrader: Grader = {
  name: 'code',
  instance: `report checks (${Object.keys(CHECKS).join(', ')})`,
  grade: async (_testCase, output) => {
    const passed = Object.values(CHECKS).filter((check) => check(output)).length;
    return { grader: 'code', score: (MAX_SCORE * passed) / Object.keys(CHECKS).length };
  },
};
