import { DATETIME_FORMAT, formatDatetime } from './datetime.ts';
import { ToolInputError } from './tool-input-error.ts';

export interface GetCurrentDatetimeInput {
  /** Tokens: YYYY, MM, DD, HH, mm, ss. Default: YYYY-MM-DD HH:mm:ss */
  dateFormat?: string;
}

// The course's first tool: the model knows roughly what day it is, but not the exact time.
export function getCurrentDatetime({ dateFormat = DATETIME_FORMAT }: GetCurrentDatetimeInput = {}, now = new Date()): string {
  if (!dateFormat.trim()) {
    throw new ToolInputError(`dateFormat cannot be empty; leave it out to get ${DATETIME_FORMAT}`);
  }
  return formatDatetime(now, dateFormat);
}
