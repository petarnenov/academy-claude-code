import type Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { AddDurationToDatetimeInput, addDurationToDatetime, addDurationToDatetimeSchema } from './add-duration-to-datetime.ts';
import { GetCurrentDatetimeInput, getCurrentDatetime, getCurrentDatetimeSchema } from './get-current-datetime.ts';
import { SetReminderInput, setReminder, setReminderSchema } from './set-reminder.ts';
import { ToolInputError } from './tool-input-error.ts';

type RunTool = (input: unknown) => string;

// Validates the model's input with the tool's Zod schema, then runs the tool function. Strict tool
// use already guarantees the shape with Claude, but not with other providers such as Ollama.
const validated =
  <Input extends z.ZodObject>(schema: Input, run: (input: z.output<Input>) => string): RunTool =>
  (input) =>
    run(schema.parse(input));

const TOOLS: Record<string, RunTool> = {
  [getCurrentDatetimeSchema.name]: validated(GetCurrentDatetimeInput, (input) => getCurrentDatetime(input)),
  [addDurationToDatetimeSchema.name]: validated(AddDurationToDatetimeInput, addDurationToDatetime),
  [setReminderSchema.name]: validated(SetReminderInput, (input) => setReminder(input)),
};

// Turns one tool call from the model into the tool_result to send back. Input the model can fix
// comes back with is_error and an instructive message, so the model can retry; any other error is
// a bug in the tool and is thrown.
// https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls#handling-errors-with-is_error
export function runTool({ id, name, input }: Pick<Anthropic.ToolUseBlock, 'id' | 'name' | 'input'>): Anthropic.ToolResultBlockParam {
  const run = TOOLS[name];
  if (!run) {
    return errorResult(id, `Unknown tool "${name}". Available tools: ${Object.keys(TOOLS).join(', ')}.`);
  }
  try {
    return { type: 'tool_result', tool_use_id: id, content: run(input) };
  } catch (error) {
    if (error instanceof ToolInputError) return errorResult(id, error.message);
    if (error instanceof z.ZodError) return errorResult(id, `Invalid input:\n${z.prettifyError(error)}`);
    throw error;
  }
}

// Runs every tool call in a reply, in order: one tool_result per tool_use block, even when a call
// fails, because the API rejects a reply to a tool_use that has no matching tool_result.
export const runToolCalls = ({ content }: Pick<Anthropic.Message, 'content'>): Anthropic.ToolResultBlockParam[] =>
  content.filter((block) => block.type === 'tool_use').map(runTool);

const errorResult = (id: string, message: string): Anthropic.ToolResultBlockParam => ({
  type: 'tool_result',
  tool_use_id: id,
  content: message,
  is_error: true,
});
