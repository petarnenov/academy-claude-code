import type { TestCase } from './schema.ts';

export type PromptTemplate = (testCase: TestCase) => string;

const task = (tweet: string) => `Classify the sentiment of the tweet below about our airline, SkyWay, as Positive or Negative.

<input_tweet>
${tweet}
</input_tweet>

Respond with only one word: Positive or Negative.`;

const example = (tweet: string, sentiment: string) => `<sample_input>${tweet}</sample_input>
<ideal_output>${sentiment}</ideal_output>`;

const SIMPLE_EXAMPLE = example('Smooth flight and a friendly crew, thanks SkyWay!', 'Positive');
const TRICKY_EXAMPLES = [
  example('Landed three hours late, but the crew was lovely the whole time. Thanks SkyWay!', 'Negative'),
  example('Oh great, SkyWay lost my bag again. Love that for me.', 'Negative'),
  example('I was dreading SkyWay after all the reviews, but zero issues this time.', 'Positive'),
  example('Seat was a bit cramped, but the price was unbeatable and we arrived early!', 'Negative'),
];

export const PROMPT_VERSIONS: Record<string, PromptTemplate> = {
  // v1: zero-shot - instructions only
  v1: ({ tweet }) => task(tweet),

  // v2: one-shot - a single, easy example that shows the format
  v2: ({ tweet }) => `${task(tweet)}

Here is an example input with an ideal response:

${SIMPLE_EXAMPLE}`,

  // v3: multi-shot - examples of the tricky cases, without saying why
  v3: ({ tweet }) => `${task(tweet)}

Here are example inputs with ideal responses:

${[SIMPLE_EXAMPLE, ...TRICKY_EXAMPLES].join('\n\n')}`,

  // v4: multi-shot - the same examples, with the reason for each label
  v4: ({ tweet }) => `${task(tweet)}

Here are example inputs with ideal responses, and why each one is ideal:

${SIMPLE_EXAMPLE}
Plain praise with no problem.

${TRICKY_EXAMPLES[0]}
The flight was late: a problem with our service makes the tweet Negative, however polite or grateful it is.

${TRICKY_EXAMPLES[1]}
Sarcasm: positive words about a lost bag.

${TRICKY_EXAMPLES[2]}
Negative words about expectations, but no problem happened.

${TRICKY_EXAMPLES[3]}
A cramped seat is a complaint about our service, so the tweet is Negative even with the praise.`,
};
