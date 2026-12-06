import { z } from 'zod';
import { reminders } from '../reminders.ts';
import { DATETIME_FORMAT, formatDatetime, parseDatetime } from './datetime.ts';
import { ToolInputError } from './tool-input-error.ts';
import { toToolSchema } from './tool-schema.ts';

export const SetReminderInput = z.strictObject({
  content: z.string().describe('What to remind the user about, such as "Doctor\'s appointment".'),
  timestamp: z.string().describe(`When to remind the user, in the format ${DATETIME_FORMAT}. Must be in the future.`),
});
export type SetReminderInput = z.input<typeof SetReminderInput>;

// The model has no way to set a reminder; this tool adds one to the app's reminders.
export function setReminder({ content, timestamp }: SetReminderInput, now = new Date()): string {
  if (!content.trim()) {
    throw new ToolInputError('content cannot be empty; say what the reminder is for');
  }
  const at = parseDatetime(timestamp, 'timestamp');
  if (at <= now) {
    throw new ToolInputError(`timestamp must be in the future; it is now ${formatDatetime(now, DATETIME_FORMAT)}`);
  }
  reminders.push({ at, content: content.trim() });
  return `Reminder set for ${formatDatetime(at, DATETIME_FORMAT)}: ${content.trim()}`;
}

export const setReminderSchema = toToolSchema({
  name: 'set_reminder',
  description: `Sets a reminder that notifies the user at the given date and time. Use it only when the
user asks to be reminded of something, not to answer questions about dates. Work out the timestamp
with get_current_datetime and add_duration_to_datetime rather than calculating it yourself; it must
be in the future. It cannot list, change or delete reminders, and it does not check for duplicates,
so call it once per reminder. Returns a confirmation with the reminder's time and content; tell the
user that time.`,
  input: SetReminderInput,
  examples: [{ content: "Doctor's appointment", timestamp: '2026-12-17 09:00:00' }],
});
