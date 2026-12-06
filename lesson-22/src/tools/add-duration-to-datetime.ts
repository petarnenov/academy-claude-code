import { DATETIME_FORMAT, formatDatetime, parseDatetime } from './datetime.ts';
import { ToolInputError } from './tool-input-error.ts';

export const DURATION_UNITS = ['seconds', 'minutes', 'hours', 'days', 'weeks', 'months', 'years'] as const;
export type DurationUnit = (typeof DURATION_UNITS)[number];

export interface AddDurationToDatetimeInput {
  /** The start, in the format YYYY-MM-DD HH:mm:ss */
  datetime: string;
  /** A whole number; negative to go back in time */
  duration: number;
  unit: DurationUnit;
}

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
