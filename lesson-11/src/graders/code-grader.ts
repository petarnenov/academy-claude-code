import { Script } from 'node:vm';
import type { OutputFormat } from '../schema.ts';
import type { Grader } from './grader.ts';

const PASS = 10;
const FAIL = 0;

const VALIDATORS: Record<OutputFormat, (code: string) => void> = {
  javascript: (code) => new Script(code),
  json: (code) => JSON.parse(code),
  regex: (pattern) => {
    if (pattern.includes('\n')) throw new SyntaxError('A plain regex pattern is a single line');
    new RegExp(pattern);
  },
};

export const codeGrader: Grader = {
  name: 'code',
  instance: 'syntax check (vm.Script, JSON.parse, RegExp)',
  grade: async (testCase, output) => ({ grader: 'code', score: gradeSyntax(output, testCase.format) }),
};

function gradeSyntax(output: string, format: OutputFormat): number {
  try {
    VALIDATORS[format](output.trim());
    return PASS;
  } catch {
    return FAIL;
  }
}
