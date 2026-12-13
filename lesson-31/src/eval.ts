import { readFile } from 'node:fs/promises';
import type { FrontierModel } from './adapters/frontier-model.ts';
import type { SystemOneModel } from './adapters/system-one-model.ts';
import { printGraderAverages, printScoreChart } from './chart.ts';
import { codeGrader } from './graders/code-grader.ts';
import { createFrontierModelGrader } from './graders/frontier-model-grader.ts';
import type { Grader } from './graders/grader.ts';
import { createSystemOneGrader } from './graders/system-one-grader.ts';
import { PROMPT_VERSIONS, type PromptTemplate } from './prompts.ts';
import { average, averageScore, type TestResult, type VersionRun } from './results.ts';
import { describeTestCase, TestCaseSchema, type TestCase } from './schema.ts';

export const DATASET_URL = new URL('../dataset.json', import.meta.url);
// More test cases at once than this exceed Ollama Cloud's limit on concurrent requests.
const MAX_CONCURRENT_TEST_CASES = 6;

export interface EvalSetup {
  frontierModel: FrontierModel; // answers the prompt under test and grades the answers
  systemOneModel?: SystemOneModel; // optional second grader
}

export async function evaluatePromptVersions({ frontierModel, systemOneModel }: EvalSetup): Promise<void> {
  const dataset = await loadDataset();
  const graders = selectGraders(frontierModel, systemOneModel);
  printSetup(frontierModel, graders, systemOneModel !== undefined, dataset.length);

  const runs: VersionRun[] = [];
  // One version at a time: running them all in parallel exceeds Ollama Cloud's concurrency limit.
  for (const [version, buildPrompt] of Object.entries(PROMPT_VERSIONS)) {
    const run = { version, results: await runEval(frontierModel, graders, buildPrompt, dataset) };
    printReport(run);
    runs.push(run);
  }
  printScoreChart(runs);
  printGraderAverages(runs, graders);
}

function selectGraders(frontierModel: FrontierModel, systemOneModel: SystemOneModel | undefined): Grader[] {
  const graders = [codeGrader, createFrontierModelGrader(frontierModel)];
  return systemOneModel ? [...graders, createSystemOneGrader(systemOneModel)] : graders;
}

async function loadDataset(): Promise<TestCase[]> {
  const json: unknown = JSON.parse(await readFile(DATASET_URL, 'utf8'));
  return TestCaseSchema.array().parse(json);
}

function runEval(
  frontierModel: FrontierModel,
  graders: Grader[],
  buildPrompt: PromptTemplate,
  dataset: TestCase[],
): Promise<TestResult[]> {
  return mapWithConcurrency(dataset, MAX_CONCURRENT_TEST_CASES, (testCase) =>
    runTestCase(frontierModel, graders, buildPrompt, testCase),
  );
}

async function mapWithConcurrency<Item, Result>(
  items: Item[],
  limit: number,
  run: (item: Item) => Promise<Result>,
): Promise<Result[]> {
  const results: Result[] = new Array(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const index = next++;
      results[index] = await run(items[index] as Item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function runTestCase(
  frontierModel: FrontierModel,
  graders: Grader[],
  buildPrompt: PromptTemplate,
  testCase: TestCase,
): Promise<TestResult> {
  const output = await frontierModel.complete(buildPrompt(testCase));
  const grades = await Promise.all(graders.map((grader) => grader.grade(testCase, output)));
  return { testCase, output, grades, score: average(grades.map(({ score }) => score)) };
}

function printSetup(frontierModel: FrontierModel, graders: Grader[], hasSystemOne: boolean, testCaseCount: number): void {
  console.log(`Evaluating ${Object.keys(PROMPT_VERSIONS).length} prompt versions on ${testCaseCount} test cases`);
  console.log(`Prompt runs on: ${frontierModel.instance}`);
  console.log('Graders:');
  for (const { name, instance } of graders) console.log(`  ${name.padEnd(11)}${instance}`);
  if (!hasSystemOne) console.log(`  ${'system-one'.padEnd(11)}skipped: TYPESAFE_API_KEY is not set`);
  console.log();
}

function printReport({ version, results }: VersionRun): void {
  console.log(`=== Prompt ${version}`);
  for (const { testCase, grades, score } of results) {
    const scores = grades.map(({ grader, score }) => `${grader} ${score.toFixed(1)}`).join(', ');
    console.log(`[${score.toFixed(1).padStart(4)}] ${scores} | ${describeTestCase(testCase)}`);
    for (const { reasoning } of grades) if (reasoning) console.log(`       ${reasoning}`);
  }
  console.log(`Average score: ${averageScore(results).toFixed(2)}\n`);
}
