import { styleText } from 'node:util';
import { averageScore, type VersionRun } from './results.ts';

const MAX_SCORE = 10;
const BAR_WIDTH = 30;
const PARTIAL_BLOCKS = ['', '▏', '▎', '▍', '▌', '▋', '▊', '▉'];
const LABEL_WIDTH = 50;
const CELL_WIDTH = 6;

export function printScoreChart(runs: VersionRun[]): void {
  console.log(styleText('bold', 'Average score by prompt version'));
  for (const { version, results } of runs) {
    const average = averageScore(results);
    console.log(`${version.padEnd(4)} ${colorByScore(average, bar(average))} ${average.toFixed(2)}`);
  }

  console.log(`\n${styleText('bold', 'Score per test case')}`);
  console.log(`${''.padEnd(LABEL_WIDTH)}${runs.map(({ version }) => version.padStart(CELL_WIDTH)).join('')}`);
  runs[0]?.results.forEach(({ testCase }, index) => {
    const label = truncate(`${testCase.format}: ${testCase.task}`, LABEL_WIDTH - 2).padEnd(LABEL_WIDTH);
    const cells = runs.map(({ results }) => {
      const score = results[index]?.score ?? 0;
      return colorByScore(score, score.toFixed(1).padStart(CELL_WIDTH));
    });
    console.log(`${label}${cells.join('')}`);
  });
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
