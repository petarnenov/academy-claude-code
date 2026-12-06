import type { TestCase } from '../schema.ts';

// The airline's labeling rule. The graders must know it; the prompt versions never see it and can
// only learn it from examples.
const HOUSE_RULE = `SkyWay labels tweets with a house rule: a tweet that reports any problem with
SkyWay's service is Negative, even when it is polite, grateful or full of praise; a tweet that
reports no problem is Positive, even when it uses negative words.`;

// What a correct answer is, shared by the frontier and System One graders. Unlike the prompt,
// the graders know the real sentiment.
export const classificationCriteria = ({ sentiment }: TestCase): string => `${HOUSE_RULE}

The answer should:
- be the correct sentiment under the house rule: ${sentiment}
- be only that one word, with no explanation, punctuation or formatting`;
