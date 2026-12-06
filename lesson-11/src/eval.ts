import { readFile } from 'node:fs/promises';
import { printGraderAverages, printScoreChart } from './chart.ts';
import { codeGrader } from './graders/code-grader.ts';
import type { Grader } from './graders/grader.ts';
import { isJevEnabled, jevGrader } from './graders/jev-grader.ts';
import { createModelGrader, type GradeWithModel } from './graders/model-grader.ts';
import { PROMPT_VERSIONS, type PromptTemplate } from './prompts.ts';
import { average, averageScore, type TestResult, type VersionRun } from './results.ts';
import { TestCaseSchema, type TestCase } from './schema.ts';

export const DATASET_URL = new URL('../dataset.json', import.meta.url);

export interface EvalModel {
  name: string;
  complete(prompt: string): Promise<string>;
  grade: GradeWithModel;
}

export async function evaluatePromptVersions(model: EvalModel): Promise<void> {
  const dataset = await loadDataset();
  const graders = selectGraders(model);
  console.log(`Evaluating ${Object.keys(PROMPT_VERSIONS).length} prompt versions on ${dataset.length} test cases with ${model.name}`);
  console.log(`Graders: ${graders.map(({ name }) => name).join(', ')}${isJevEnabled() ? '' : ' (jev skipped: TYPESAFE_API_KEY is not set)'}\n`);

  const runs: VersionRun[] = [];
  // One version at a time: running them all in parallel exceeds Ollama Cloud's concurrency limit.
  for (const [version, buildPrompt] of Object.entries(PROMPT_VERSIONS)) {
    const run = { version, results: await runEval(model, graders, buildPrompt, dataset) };
    printReport(run);
    runs.push(run);
  }
  printScoreChart(runs);
  printGraderAverages(runs, graders);
}

function selectGraders(model: EvalModel): Grader[] {
  const graders = [codeGrader, createModelGrader(model.grade)];
  return isJevEnabled() ? [...graders, jevGrader] : graders;
}

async function loadDataset(): Promise<TestCase[]> {
  const json: unknown = JSON.parse(await readFile(DATASET_URL, 'utf8'));
  return TestCaseSchema.array().parse(json);
}

function runEval(model: EvalModel, graders: Grader[], buildPrompt: PromptTemplate, dataset: TestCase[]): Promise<TestResult[]> {
  return Promise.all(dataset.map((testCase) => runTestCase(model, graders, buildPrompt, testCase)));
}

async function runTestCase(
  model: EvalModel,
  graders: Grader[],
  buildPrompt: PromptTemplate,
  testCase: TestCase,
): Promise<TestResult> {
  const output = await model.complete(buildPrompt(testCase.task));
  const grades = await Promise.all(graders.map((grader) => grader.grade(testCase, output)));
  return { testCase, output, grades, score: average(grades.map(({ score }) => score)) };
}

function printReport({ version, results }: VersionRun): void {
  console.log(`=== Prompt ${version}`);
  for (const { testCase, grades, score } of results) {
    const scores = grades.map(({ grader, score }) => `${grader} ${score.toFixed(1)}`).join(', ');
    console.log(`[${score.toFixed(1).padStart(4)}] ${scores} | ${testCase.format}: ${testCase.task}`);
    for (const { reasoning } of grades) if (reasoning) console.log(`       ${reasoning}`);
  }
  console.log(`Average score: ${averageScore(results).toFixed(2)}\n`);
}
