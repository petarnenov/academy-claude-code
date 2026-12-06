import type Anthropic from '@anthropic-ai/sdk';
import { addDurationToDatetimeSchema } from './add-duration-to-datetime.ts';
import { getCurrentDatetimeSchema } from './get-current-datetime.ts';
import { setReminderSchema } from './set-reminder.ts';

// The tool specifications to send with a request, in the `tools` parameter.
export const TOOL_SCHEMAS: Anthropic.Tool[] = [getCurrentDatetimeSchema, addDurationToDatetimeSchema, setReminderSchema];
