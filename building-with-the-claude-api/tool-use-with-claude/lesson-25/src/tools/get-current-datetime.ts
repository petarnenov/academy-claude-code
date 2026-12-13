import { z } from 'zod';
import { TIME_ZONE } from '../clock.ts';
import { DATETIME_FORMAT, formatDatetime } from './datetime.ts';
import { ToolInputError } from './tool-input-error.ts';
import { toToolSchema } from './tool-schema.ts';

export const GetCurrentDatetimeInput = z.strictObject({
  date_format: z
    .string()
    .default(DATETIME_FORMAT)
    .describe('The format of the result, built from the tokens YYYY, MM, DD, HH, mm, ss and dddd (the weekday name), such as "dddd YYYY-MM-DD" for the weekday and date.'),
});
export type GetCurrentDatetimeInput = z.input<typeof GetCurrentDatetimeInput>;

// The course's first tool: the model knows roughly what day it is, but not the exact time.
export function getCurrentDatetime({ date_format = DATETIME_FORMAT }: GetCurrentDatetimeInput = {}, now = new Date()): string {
  if (!date_format.trim()) {
    throw new ToolInputError(`date_format cannot be empty; leave it out to get ${DATETIME_FORMAT}`);
  }
  return formatDatetime(now, date_format);
}

export const getCurrentDatetimeSchema = toToolSchema({
  name: 'get_current_datetime',
  description: `Returns the current date and time in the user's local time zone (${TIME_ZONE}). Use it
whenever an answer depends on the current date or time, such as "what time is it", "today" or a
date relative to now, instead of guessing or trusting a date mentioned earlier in the conversation.
Do not use it for date arithmetic: pass its result to add_duration_to_datetime. Returns the date
and time as a string, by default in the format ${DATETIME_FORMAT}; add dddd to date_format to get
the weekday name, which you need for dates such as "next Thursday".`,
  input: GetCurrentDatetimeInput,
  examples: [{}, { date_format: 'dddd YYYY-MM-DD HH:mm' }],
});
