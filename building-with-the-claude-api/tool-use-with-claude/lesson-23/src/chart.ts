import { styleText } from 'node:util';
import type { Grader } from './graders/grader.ts';
import { describeTestCase } from './schema.ts';
import { average, averageScore, findGrade, type TestResult, type VersionRun } from './results.ts';

const MAX_SCORE = 10;
const BAR_WIDTH = 30;
const PARTIAL_BLOCKS = ['', '▏', '▎', '▍', '▌', '▋', '▊', '▉'];
const LABEL_WIDTH = 50;
const CELL_WIDTH = 7;

export function printScoreChart(runs: VersionRun[]): void {
  console.log(styleText('bold', 'Average score by prompt version'));
  for (const { version, results } of runs) {
    const average = averageScore(results);
    console.log(`${version.padEnd(4)} ${colorByScore(average, bar(average))} ${average.toFixed(2)}`);
  }

  console.log(`\n${styleText('bold', 'Score per test case')}`);
  console.log(`${''.padEnd(LABEL_WIDTH)}${runs.map(({ version }) => version.padStart(CELL_WIDTH)).join('')}`);
  runs[0]?.results.forEach(({ testCase }, index) => {
    const label = truncate(describeTestCase(testCase), LABEL_WIDTH - 2).padEnd(LABEL_WIDTH);
    const cells = runs.map(({ results }) => scoreCell(results[index]?.score));
    console.log(`${label}${cells.join('')}`);
  });
}

export function printGraderAverages(runs: VersionRun[], graders: Grader[]): void {
  const columns = [...graders.map(({ name }) => name), 'total'];
  const widths = columns.map((column) => Math.max(CELL_WIDTH, column.length + 2));
  console.log(`\n${styleText('bold', 'Average score by grader')}`);
  console.log(`${''.padEnd(5)}${columns.map((column, index) => column.padStart(widths[index] ?? CELL_WIDTH)).join('')}`);
  for (const { version, results } of runs) {
    const scores = [...graders.map(({ name }) => averageGrade(results, name)), averageScore(results)];
    console.log(`${version.padEnd(5)}${scores.map((score, index) => scoreCell(score, widths[index])).join('')}`);
  }
}

function averageGrade(results: TestResult[], grader: Grader['name']): number | undefined {
  const scores = results.flatMap((result) => findGrade(result, grader)?.score ?? []);
  return scores.length > 0 ? average(scores) : undefined;
}

function scoreCell(score: number | undefined, width = CELL_WIDTH): string {
  if (score === undefined) return '-'.padStart(width);
  return colorByScore(score, score.toFixed(2).padStart(width));
}

function bar(score: number): string {
  const eighths = Math.round((score / MAX_SCORE) * BAR_WIDTH * 8);
  const full = '█'.repeat(Math.floor(eighths / 8));
  const partial = PARTIAL_BLOCKS[eighths % 8];
  return `${full}${partial}`.padEnd(BAR_WIDTH);
}

function colorByScore(score: number, text: string): string {
  if (score >= 8) return styleText('green', text);
  if (score >= 5) return styleText('yellow', text);
  return styleText('red', text);
}

function truncate(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}
