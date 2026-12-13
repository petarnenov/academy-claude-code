import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

/** One input_json_delta: a piece of a tool's input JSON, and when it arrived */
export interface ToolInputChunk {
  elapsedMs: number;
  partialJson: string;
}

/** What streamToolInput needs from the SDK's MessageStream; tests give it a scripted fake */
export interface ToolInputStream extends AsyncIterable<Anthropic.MessageStreamEvent> {
  finalMessage(): Promise<Anthropic.Message>;
}

export type StreamedReply =
  | { ok: true; message: Anthropic.Message; chunks: ToolInputChunk[] }
  | { ok: false; error: string; chunks: ToolInputChunk[] };

export type CheckedToolInput<Input> = { ok: true; input: Input } | { ok: false; error: string };

// Reads a streamed reply and records every piece of tool input JSON with the time it arrived.
// With eager_input_streaming the API no longer validates the JSON, and the SDK parses a tool's
// input when its block ends: JSON it cannot parse rejects the stream. That is returned as an
// error, so the tool never runs; API errors, such as a rate limit, are not bad JSON and are thrown.
export async function streamToolInput(stream: ToolInputStream, now = () => performance.now()): Promise<StreamedReply> {
  const start = now();
  const chunks: ToolInputChunk[] = [];
  try {
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'input_json_delta') {
        chunks.push({ elapsedMs: Math.round(now() - start), partialJson: event.delta.partial_json });
      }
    }
    return { ok: true, message: await stream.finalMessage(), chunks };
  } catch (error) {
    if (error instanceof Anthropic.APIError || !(error instanceof Error)) throw error;
    return { ok: false, error: error.message, chunks };
  }
}

// The SDK's parser is tolerant: broken JSON can come back as a shorter object instead of an error.
// So check the parsed input against the tool's schema before running the tool.
export function checkToolInput<Schema extends z.ZodType>(schema: Schema, input: unknown): CheckedToolInput<z.output<Schema>> {
  const parsed = schema.safeParse(input);
  return parsed.success ? { ok: true, input: parsed.data } : { ok: false, error: z.prettifyError(parsed.error) };
}

// A stop for max_tokens can cut a tool's input short, and a refusal can stop it mid-input: in both
// the input may still parse, so the turn's tools must not run.
export function unfinishedToolInputReason({ stop_reason }: Pick<Anthropic.Message, 'stop_reason'>): string | undefined {
  if (stop_reason === 'max_tokens') return 'the reply hit max_tokens, so the tool input may be cut short';
  if (stop_reason === 'refusal') return 'Claude refused, so the tool input may be incomplete';
  return undefined;
}

// The error result Anthropic suggests for input that is not valid JSON, so Claude can try again.
// JSON.stringify escapes the quotes in the broken input.
export const invalidJsonResult = (toolUseId: string, rawInput: string): Anthropic.ToolResultBlockParam => ({
  type: 'tool_result',
  tool_use_id: toolUseId,
  content: JSON.stringify({ INVALID_JSON: rawInput }),
  is_error: true,
});
