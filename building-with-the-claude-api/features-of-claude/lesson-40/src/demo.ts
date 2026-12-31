import { readFile } from 'node:fs/promises';

const IMAGE_URL = new URL('../images/marbles.png', import.meta.url);

const DEFAULT_QUESTION = 'How many marbles are in this image, and how many are there of each color?';

const COUNTING_STEPS = `Use this method to answer the question about the attached image:
1. Go through the image row by row, from left to right. Give each marble a number and note its color.
2. Count again in a different order, starting from the bottom-left corner.
3. If the two counts differ, check the image again before answering.

List the numbered marbles, then give the verified final answer.`;

type Result = {
  answer: string;
  inputTokens: number | undefined;
  outputTokens: number | undefined;
  stop?: string | null;
};

export async function compareImagePrompts(
  label: string,
  request: (imageBase64: string, prompt: string) => Promise<Result>,
): Promise<void> {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const imageBase64 = await readFile(IMAGE_URL, 'base64');
  const prompts = {
    simple: question,
    'step-by-step': `${COUNTING_STEPS}\n\nQuestion:\n${question}`,
  };
  console.log('Image: images/marbles.png');
  console.log(`Question: ${question}`);

  for (const [name, prompt] of Object.entries(prompts)) {
    console.log(`\n${label} · ${name} prompt`);
    const started = performance.now();
    const result = await request(imageBase64, prompt);
    console.log(`Time: ${Math.round(performance.now() - started)} ms · input tokens: ${result.inputTokens ?? 'unavailable'} · output tokens: ${result.outputTokens ?? 'unavailable'}`);
    if (result.stop) console.log(`Stop reason: ${result.stop}`);
    console.log(`Answer: ${result.answer || '(no answer text returned)'}`);
  }
}
