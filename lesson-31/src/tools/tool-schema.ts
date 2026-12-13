import type Anthropic from '@anthropic-ai/sdk';
import { transformJSONSchema } from '@anthropic-ai/sdk/lib/transform-json-schema';
import { z } from 'zod';

export interface ToolDefinition<Input extends z.ZodObject> {
  /** The name the model calls the tool by, in snake_case */
  name: string;
  /** What the tool does, when to use it and when not, its limits and what it returns */
  description: string;
  /** The tool's arguments; the same Zod schema types and validates the tool function's input */
  input: Input;
  /** Valid example inputs, for arguments with a format that is easy to get wrong */
  examples: z.input<Input>[];
}

// Zod bounds every integer to the safe integer range; for the model that is noise, not a rule.
function dropSafeIntegerBounds({ jsonSchema }: { jsonSchema: Record<string, unknown> }): void {
  if (jsonSchema['minimum'] === Number.MIN_SAFE_INTEGER && jsonSchema['maximum'] === Number.MAX_SAFE_INTEGER) {
    delete jsonSchema['minimum'];
    delete jsonSchema['maximum'];
  }
}

// Builds the tool specification the API expects, following Anthropic's guidance:
// https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools#best-practices-for-tool-definitions
export function toToolSchema<Input extends z.ZodObject>({ name, description, input, examples }: ToolDefinition<Input>): Anthropic.Tool {
  // io: 'input' describes what the model sends, so an argument with a default is not required.
  // transformJSONSchema (from the SDK) fits the schema to what strict tool use supports: it closes
  // every object and moves unsupported constraints, such as the bounds Zod adds to integers, into
  // the description.
  const inputSchema = transformJSONSchema(z.toJSONSchema(input, { io: 'input', override: dropSafeIntegerBounds }));
  return {
    name,
    // The descriptions are written over several lines in the code; the model gets one paragraph.
    description: description.replace(/\s+/g, ' ').trim(),
    input_schema: { ...inputSchema, type: 'object' },
    input_examples: examples,
    // Constrains sampling, so the tool input always matches input_schema.
    strict: true,
  };
}
