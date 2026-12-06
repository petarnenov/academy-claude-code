import { reminders } from '../reminders.ts';
import { DATETIME_FORMAT, formatDatetime, parseDatetime } from './datetime.ts';
import { ToolInputError } from './tool-input-error.ts';

export interface SetReminderInput {
  /** What to remind the user about */
  content: string;
  /** When, in the format YYYY-MM-DD HH:mm:ss */
  timestamp: string;
}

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
