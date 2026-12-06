import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { reminders } from '../reminders.ts';
import { addDurationToDatetime, type DurationUnit } from './add-duration-to-datetime.ts';
import { getCurrentDatetime } from './get-current-datetime.ts';
import { setReminder } from './set-reminder.ts';
import { ToolInputError } from './tool-input-error.ts';

const NOW = new Date(2026, 11, 6, 17, 5, 9); // Sunday, 2026-12-06 17:05:09 local time

const rejectsWith = (call: () => unknown, message: RegExp) =>
  assert.throws(call, (error) => error instanceof ToolInputError && message.test(error.message));

describe('getCurrentDatetime', () => {
  test('returns the current date and time in the default format', () => {
    assert.equal(getCurrentDatetime({}, NOW), '2026-12-06 17:05:09');
  });

  test('uses the requested format', () => {
    assert.equal(getCurrentDatetime({ date_format: 'HH:mm' }, NOW), '17:05');
  });

  test('gives the weekday name', () => {
    assert.equal(getCurrentDatetime({ date_format: 'dddd YYYY-MM-DD' }, NOW), 'Sunday 2026-12-06');
  });

  test('rejects an empty format', () => {
    rejectsWith(() => getCurrentDatetime({ date_format: ' ' }, NOW), /date_format cannot be empty/);
  });
});

describe('addDurationToDatetime', () => {
  const add = (datetime: string, duration: number, unit: DurationUnit) =>
    addDurationToDatetime({ datetime, duration, unit });

  test('adds days across a leap day', () => {
    assert.equal(add('2027-06-15 00:00:00', 365, 'days'), '2028-06-14 00:00:00');
  });

  test('adds days across a year and goes back with a negative duration', () => {
    assert.equal(add('2026-02-28', 1000, 'days'), '2028-11-24 00:00:00');
    assert.equal(add('2027-03-01', -90, 'days'), '2026-12-01 00:00:00');
  });

  test('adds hours past midnight and weeks', () => {
    assert.equal(add('2026-12-06 22:30:00', 3, 'hours'), '2026-12-07 01:30:00');
    assert.equal(add('2026-11-30', 17, 'weeks'), '2027-03-29 00:00:00');
  });

  test('keeps a month-end date at the end of a shorter month', () => {
    assert.equal(add('2027-01-31 09:00:00', 1, 'months'), '2027-02-28 09:00:00');
    assert.equal(add('2028-02-29', 1, 'years'), '2029-02-28 00:00:00');
  });

  test('rejects a fractional duration, an unknown unit and a malformed date', () => {
    rejectsWith(() => add('2026-12-06', 1.5, 'hours'), /whole number.*90 minutes/);
    rejectsWith(() => add('2026-12-06', 1, 'fortnights' as DurationUnit), /unit must be one of/);
    rejectsWith(() => add('next Thursday', 7, 'days'), /datetime must be in the format/);
    rejectsWith(() => add('2027-02-30', 1, 'days'), /not a real date/);
  });
});

describe('setReminder', () => {
  beforeEach(() => {
    reminders.length = 0;
  });

  test('adds a reminder and confirms it', () => {
    const confirmation = setReminder({ content: "Doctor's appointment", timestamp: '2026-12-17 09:00' }, NOW);
    assert.equal(confirmation, "Reminder set for 2026-12-17 09:00:00: Doctor's appointment");
    assert.deepEqual(reminders, [{ at: new Date(2026, 11, 17, 9, 0, 0), content: "Doctor's appointment" }]);
  });

  test('rejects empty content and a time in the past, and adds nothing', () => {
    rejectsWith(() => setReminder({ content: '', timestamp: '2026-12-17 09:00' }, NOW), /content cannot be empty/);
    rejectsWith(() => setReminder({ content: 'Call mom', timestamp: '2026-12-06 08:00' }, NOW), /must be in the future; it is now 2026-12-06 17:05:09/);
    assert.equal(reminders.length, 0);
  });
});
