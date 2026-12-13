import Anthropic from '@anthropic-ai/sdk';
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { SaveArticleInput } from './article/save-article.ts';
import { checkToolInput, invalidJsonResult, streamToolInput, unfinishedToolInputReason, type ToolInputStream } from './eager-tool-input.ts';

const inputDelta = (partial_json: string): Anthropic.MessageStreamEvent => ({
  type: 'content_block_delta',
  index: 0,
  delta: { type: 'input_json_delta', partial_json },
});

const textDelta = (text: string): Anthropic.MessageStreamEvent => ({
  type: 'content_block_delta',
  index: 0,
  delta: { type: 'text_delta', text },
});

const REPLY = { stop_reason: 'tool_use', content: [] } as unknown as Anthropic.Message;

// A stream that yields the events, then fails with the error, if there is one.
function fakeStream(events: Anthropic.MessageStreamEvent[], error?: Error): ToolInputStream {
  return {
    async *[Symbol.asyncIterator]() {
      yield* events;
      if (error) throw error;
    },
    finalMessage: async () => REPLY,
  };
}

// A clock that moves 10 ms every time it is read.
function steppingClock(): () => number {
  let time = 0;
  return () => (time += 10);
}

const VALID_ARTICLE = { abstract: 'Vector storage keeps embeddings.', meta: { word_count: 4, review: 'Short.' } };

describe('streamToolInput', () => {
  test('records each piece of tool input with the time it arrived, and skips text', async () => {
    const stream = fakeStream([textDelta('Saving it.'), inputDelta('{"abstract": "Vec'), inputDelta('tor"}')]);

    const reply = await streamToolInput(stream, steppingClock());

    assert.deepEqual(reply, {
      ok: true,
      message: REPLY,
      chunks: [
        { elapsedMs: 10, partialJson: '{"abstract": "Vec' },
        { elapsedMs: 20, partialJson: 'tor"}' },
      ],
    });
  });

  test('returns JSON the SDK cannot parse as an error, with the chunks received', async () => {
    const stream = fakeStream([inputDelta('{"meta": {"word_count": undefined')], new Error('Unable to parse tool parameter JSON'));

    const reply = await streamToolInput(stream, steppingClock());

    assert.deepEqual(reply, {
      ok: false,
      error: 'Unable to parse tool parameter JSON',
      chunks: [{ elapsedMs: 10, partialJson: '{"meta": {"word_count": undefined' }],
    });
  });

  test('throws API errors instead of reading them as bad JSON', async () => {
    const rateLimit = new Anthropic.RateLimitError(429, undefined, 'rate limited', new Headers());

    await assert.rejects(streamToolInput(fakeStream([], rateLimit)), Anthropic.RateLimitError);
  });
});

describe('checkToolInput', () => {
  test('accepts input that matches the schema', () => {
    assert.deepEqual(checkToolInput(SaveArticleInput, VALID_ARTICLE), { ok: true, input: VALID_ARTICLE });
  });

  test('rejects input the tolerant parser cut short or got wrong', () => {
    const cutShort = { abstract: 'Vector storage' };
    const wrongType = { ...VALID_ARTICLE, meta: { ...VALID_ARTICLE.meta, word_count: 'undefined' } };

    for (const input of [cutShort, wrongType]) {
      const checked = checkToolInput(SaveArticleInput, input);
      assert.equal(checked.ok, false);
      assert.match(checked.ok ? '' : checked.error, /meta/);
    }
  });
});

describe('unfinishedToolInputReason', () => {
  test('names the stop reasons that can leave a tool input unfinished', () => {
    assert.match(unfinishedToolInputReason({ stop_reason: 'max_tokens' }) ?? '', /max_tokens/);
    assert.match(unfinishedToolInputReason({ stop_reason: 'refusal' }) ?? '', /refused/);
    assert.equal(unfinishedToolInputReason({ stop_reason: 'tool_use' }), undefined);
  });
});

describe('invalidJsonResult', () => {
  test('sends the broken input back as an error, with its quotes escaped', () => {
    const raw = '{"word_count": undefined}';

    const result = invalidJsonResult('toolu_01', raw);

    assert.deepEqual(result, { type: 'tool_result', tool_use_id: 'toolu_01', content: '{"INVALID_JSON":"{\\"word_count\\": undefined}"}', is_error: true });
    assert.deepEqual(JSON.parse(result.content as string), { INVALID_JSON: raw });
  });
});
