import { z } from 'zod';
import { toToolSchema } from '../tools/tool-schema.ts';

// The course's save_article tool. Its input has a long string and a nested object, so the stream
// shows how the API buffers a whole top-level key, such as "meta", before it sends any of it.
export const SaveArticleInput = z.strictObject({
  abstract: z.string().describe('A summary of the article in one paragraph of 100 to 150 words.'),
  meta: z
    .strictObject({
      word_count: z.int().positive().describe('The number of words in the abstract.'),
      review: z.string().describe('A short critical review of the article, two or three sentences.'),
    })
    .describe('Facts about the article and a review of it.'),
});
export type SaveArticleInput = z.output<typeof SaveArticleInput>;

export const saveArticleSchema = toToolSchema({
  name: 'save_article',
  description: `Saves an article's abstract, word count and review. Use it when the user asks to
write or summarize an article and save it. Write the whole abstract in the abstract argument, not in
the reply text. It does not publish the article and returns nothing but a confirmation.`,
  input: SaveArticleInput,
  examples: [
    {
      abstract: 'This paper presents a novel approach to storing vectors...',
      meta: { word_count: 120, review: 'This paper introduces a clear method but leaves its evaluation thin.' },
    },
  ],
});
