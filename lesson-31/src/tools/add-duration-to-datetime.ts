import { z } from 'zod';
import { DATETIME_FORMAT, formatDatetime, parseDatetime } from './datetime.ts';
import { ToolInputError } from './tool-input-error.ts';
import { toToolSchema } from './tool-schema.ts';

export const DURATION_UNITS = ['seconds', 'minutes', 'hours', 'days', 'weeks', 'months', 'years'] as const;
export type DurationUnit = (typeof DURATION_UNITS)[number];

export const AddDurationToDatetimeInput = z.strictObject({
  datetime: z.string().describe(`The start date and time, in the format ${DATETIME_FORMAT}. A date alone means midnight.`),
  duration: z.number().int().describe('How many units to add, as a whole number. Negative to go back in time.'),
  unit: z.enum(DURATION_UNITS).describe('The unit of the duration.'),
});
export type AddDurationToDatetimeInput = z.input<typeof AddDurationToDatetimeInput>;

// The model gets long date sums wrong about one time in four (lesson 21); code does not.
export function addDurationToDatetime({ datetime, duration, unit }: AddDurationToDatetimeInput): string {
  if (!Number.isInteger(duration)) {
    throw new ToolInputError(`duration must be a whole number, got ${duration}; use a smaller unit, such as 90 minutes instead of 1.5 hours`);
  }
  if (!DURATION_UNITS.includes(unit)) {
    throw new ToolInputError(`unit must be one of ${DURATION_UNITS.join(', ')}, got "${unit}"`);
  }
  const start = parseDatetime(datetime, 'datetime');
  return formatDatetime(addDuration(start, duration, unit), DATETIME_FORMAT);
}

function addDuration(start: Date, amount: number, unit: DurationUnit): Date {
  const result = new Date(start);
  switch (unit) {
    case 'seconds':
      result.setSeconds(result.getSeconds() + amount);
      return result;
    case 'minutes':
      result.setMinutes(result.getMinutes() + amount);
      return result;
    case 'hours':
      result.setHours(result.getHours() + amount);
      return result;
    case 'days':
      result.setDate(result.getDate() + amount);
      return result;
    case 'weeks':
      result.setDate(result.getDate() + 7 * amount);
      return result;
    case 'months':
      return addMonths(start, amount);
    case 'years':
      return addMonths(start, 12 * amount);
  }
}

// A month later than 31 January is the last day of February, not 3 March.
function addMonths(start: Date, months: number): Date {
  const result = new Date(start);
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDayOfMonth = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(start.getDate(), lastDayOfMonth));
  return result;
}

export const addDurationToDatetimeSchema = toToolSchema({
  name: 'add_duration_to_datetime',
  description: `Adds a duration to a date and time and returns the result. Use it for any date or time
arithmetic, such as "in 3 hours", "10 days from today" or "1000 days after 2026-02-28", instead of
calculating yourself; it handles month lengths and leap years. It does not know the current date:
for a date relative to now, call get_current_datetime first and pass its result as datetime. It
does not find weekdays either: work out "next Thursday" from the weekday get_current_datetime
returns, then add the days. The duration must be a whole number, so use a smaller unit for a
fraction (90 minutes, not 1.5 hours); adding months or years to the end of a month gives the end
of the target month (2027-01-31 plus 1 month is 2027-02-28). Returns the resulting date and time
in the format ${DATETIME_FORMAT}.`,
  input: AddDurationToDatetimeInput,
  examples: [
    { datetime: '2026-12-06 17:05:00', duration: 3, unit: 'hours' },
    { datetime: '2027-03-01', duration: -90, unit: 'days' },
  ],
});
