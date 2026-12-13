const DEFAULT_QUESTION =
  'A visitor joins Guest Wi-Fi at 10:30 a.m. and has a package to collect. At 5:15 p.m., can they still use Wi-Fi and collect the package? Give the cutoff time for each service.';

export const SYSTEM_PROMPT =
  'Answer using the supplied handbook excerpts. Give a concise final answer and cite the relevant excerpt IDs. Say when the excerpts do not provide enough information.';

const CONTEXT = `[guest-wifi] Guest Wi-Fi
Visitors connect to the Cedar-Guest network. Guest access expires after eight hours. Reception can issue a fresh code if a visitor needs more time.

[office-deliveries] Office deliveries
Couriers leave packages at the east reception desk. Staff can collect them from nine in the morning until five in the afternoon.`;

type Result = {
  answer: string;
  thinking: string;
  outputTokens: number | undefined;
  stop?: string | null;
};

export async function compareThinking(
  label: string,
  request: (effort: 'low' | 'high', prompt: string) => Promise<Result>,
): Promise<void> {
  const question = process.argv[2]?.trim() || process.env.QUESTION?.trim() || DEFAULT_QUESTION;
  const prompt = `Handbook excerpts:\n${CONTEXT}\n\nQuestion:\n${question}`;
  console.log(`Question: ${question}`);

  for (const effort of ['low', 'high'] as const) {
    console.log(`\n${label} · ${effort} effort`);
    const started = performance.now();
    const result = await request(effort, prompt);
    console.log(`Time: ${Math.round(performance.now() - started)} ms · output tokens: ${result.outputTokens ?? 'unavailable'}`);
    if (result.stop) console.log(`Stop reason: ${result.stop}`);
    console.log(`Thinking content returned: ${result.thinking.length} characters`);
    console.log(`Answer: ${result.answer || '(no answer text returned)'}`);
  }
}
