import { ToolInputError } from './tool-input-error.ts';

// The date and time format the tools read and write, in local time. The model gets this format in
// the tool descriptions, so it can pass a result of one tool straight to another.
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

const pad = (value: number, length = 2): string => String(value).padStart(length, '0');

const TOKEN_PATTERN = /YYYY|dddd|MM|DD|HH|mm|ss/g;
const TOKENS: Record<string, (date: Date) => string> = {
  YYYY: (date) => pad(date.getFullYear(), 4),
  dddd: (date) => date.toLocaleDateString('en-US', { weekday: 'long' }),
  MM: (date) => pad(date.getMonth() + 1),
  DD: (date) => pad(date.getDate()),
  HH: (date) => pad(date.getHours()),
  mm: (date) => pad(date.getMinutes()),
  ss: (date) => pad(date.getSeconds()),
};

export const formatDatetime = (date: Date, format = DATETIME_FORMAT): string =>
  format.replace(TOKEN_PATTERN, (token) => TOKENS[token]?.(date) ?? token);

const DATETIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/;

// Reads "YYYY-MM-DD", "YYYY-MM-DD HH:mm" or "YYYY-MM-DD HH:mm:ss" as local time. `argument` names
// the tool argument in the error message.
export function parseDatetime(text: string, argument: string): Date {
  const match = DATETIME_PATTERN.exec(text.trim());
  if (!match) {
    throw new ToolInputError(`${argument} must be in the format ${DATETIME_FORMAT}, got "${text}"`);
  }
  const [year, month, day, hours = 0, minutes = 0, seconds = 0] = match.slice(1).map((part) => Number(part ?? 0));
  const date = new Date(year!, month! - 1, day, hours, minutes, seconds);
  if (date.getMonth() !== month! - 1 || date.getDate() !== day || hours > 23 || minutes > 59 || seconds > 59) {
    throw new ToolInputError(`${argument} is not a real date and time: "${text}"`);
  }
  return date;
}
