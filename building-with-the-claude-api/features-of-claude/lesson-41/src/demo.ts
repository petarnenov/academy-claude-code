import { readFile } from 'node:fs/promises';

const REPORT_URL = new URL('../documents/front-desk-report.pdf', import.meta.url);

const DEFAULT_QUESTIONS = [
  'Summarize the document in one sentence.',
  'Which courier had the largest increase in packages from July to September, and by how many?',
  'Which weekday had the most visitors on average, and approximately how many?',
];

type Result = {
  answer: string;
  inputTokens: number | undefined;
  outputTokens: number | undefined;
  stop?: string | null;
};

export function readReport(): Promise<Buffer> {
  return readFile(REPORT_URL);
}

export async function askAboutReport(
  label: string,
  request: (question: string) => Promise<Result>,
): Promise<void> {
  const customQuestion = process.argv[2]?.trim() || process.env.QUESTION?.trim();
  const questions = customQuestion ? [customQuestion] : DEFAULT_QUESTIONS;
  console.log(`${label} · documents/front-desk-report.pdf`);

  for (const question of questions) {
    console.log(`\nQuestion: ${question}`);
    const started = performance.now();
    const result = await request(question);
    console.log(`Time: ${Math.round(performance.now() - started)} ms · input tokens: ${result.inputTokens ?? 'unavailable'} · output tokens: ${result.outputTokens ?? 'unavailable'}`);
    if (result.stop) console.log(`Stop reason: ${result.stop}`);
    console.log(`Answer: ${result.answer || '(no answer text returned)'}`);
  }
}
