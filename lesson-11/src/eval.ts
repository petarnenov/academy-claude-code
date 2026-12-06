import { readFile } from 'node:fs/promises';
import { gradeSyntax } from './code-grader.ts';
import { PROMPT_VERSIONS, type PromptTemplate } from './prompts.ts';
import { TestCaseSchema, type ModelGrade, type TestCase } from './schema.ts';

export const DATASET_URL = new URL('../dataset.json', import.meta.url);

export interface EvalModel {
  name: string;
  complete(prompt: string): Promise<string>;
  grade(graderPrompt: string): Promise<ModelGrade>;
}

interface TestResult {
  testCase: TestCase;
  output: string;
  modelGrade: ModelGrade;
  syntaxScore: number;
  score: number;
}

export async function evaluatePromptVersions(model: EvalModel): Promise<void> {
  const dataset = await loadDataset();
  console.log(`Evaluating ${Object.keys(PROMPT_VERSIONS).length} prompt versions on ${dataset.length} test cases with ${model.name}\n`);

  for (const [version, buildPrompt] of Object.entries(PROMPT_VERSIONS)) {
    const results = await runEval(model, buildPrompt, dataset);
    printReport(version, results);
  }
}

async function loadDataset(): Promise<TestCase[]> {
  const json: unknown = JSON.parse(await readFile(DATASET_URL, 'utf8'));
  return TestCaseSchema.array().parse(json);
}

function runEval(model: EvalModel, buildPrompt: PromptTemplate, dataset: TestCase[]): Promise<TestResult[]> {
  return Promise.all(dataset.map((testCase) => runTestCase(model, buildPrompt, testCase)));
}

async function runTestCase(model: EvalModel, buildPrompt: PromptTemplate, testCase: TestCase): Promise<TestResult> {
  const output = await model.complete(buildPrompt(testCase.task));
  const modelGrade = await model.grade(buildGraderPrompt(testCase, output));
  const syntaxScore = gradeSyntax(output, testCase.format);
  return { testCase, output, modelGrade, syntaxScore, score: (modelGrade.score + syntaxScore) / 2 };
}

function buildGraderPrompt(testCase: TestCase, output: string): string {
  return `You are an expert code reviewer. Evaluate this AI-generated solution.

<task>${testCase.task}</task>
<expected_format>${testCase.format}</expected_format>
<solution>${output}</solution>

List 1-3 strengths and 1-3 weaknesses, explain your reasoning briefly, then give a score from 1 to 10
for how well the solution follows the task and the expected format.`;
}

function printReport(version: string, results: TestResult[]): void {
  console.log(`=== Prompt ${version}`);
  for (const { testCase, modelGrade, syntaxScore, score } of results) {
    console.log(`[${score.toFixed(1).padStart(4)}] model ${modelGrade.score}, syntax ${syntaxScore} | ${testCase.format}: ${testCase.task}`);
    console.log(`       ${modelGrade.reasoning}`);
  }
  const average = results.reduce((sum, result) => sum + result.score, 0) / results.length;
  console.log(`Average score: ${average.toFixed(2)}\n`);
}
