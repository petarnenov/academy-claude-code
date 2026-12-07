import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { AddDurationToDatetimeInput, addDurationToDatetimeSchema } from './add-duration-to-datetime.ts';
import { GetCurrentDatetimeInput, getCurrentDatetimeSchema } from './get-current-datetime.ts';
import { TOOL_SCHEMAS } from './index.ts';
import { SetReminderInput, setReminderSchema } from './set-reminder.ts';

const propertiesOf = (schema: (typeof TOOL_SCHEMAS)[number]) =>
  schema.input_schema.properties as Record<string, { description?: string }>;

describe('tool schemas', () => {
  test('have unique snake_case names and a description of at least three sentences', () => {
    assert.equal(new Set(TOOL_SCHEMAS.map(({ name }) => name)).size, TOOL_SCHEMAS.length);
    for (const { name, description = '' } of TOOL_SCHEMAS) {
      assert.match(name, /^[a-z]+(_[a-z]+)*$/);
      assert.ok(description.split(/\.\s/).length >= 3, `${name} needs 3-4 sentences`);
      assert.doesNotMatch(description, /\n/);
    }
  });

  test('describe every argument', () => {
    for (const schema of TOOL_SCHEMAS) {
      for (const [argument, { description }] of Object.entries(propertiesOf(schema))) {
        assert.ok(description, `${schema.name}.${argument} has no description`);
      }
    }
  });

  test('require the arguments without a default', () => {
    assert.deepEqual(getCurrentDatetimeSchema.input_schema.required ?? [], []);
    assert.deepEqual(addDurationToDatetimeSchema.input_schema.required, ['datetime', 'duration', 'unit']);
    assert.deepEqual(setReminderSchema.input_schema.required, ['content', 'timestamp']);
  });

  test('use strict tool use and close every input object', () => {
    for (const schema of TOOL_SCHEMAS) {
      assert.equal(schema.strict, true, schema.name);
      assert.equal(schema.input_schema['additionalProperties'], false, schema.name);
    }
  });

  test('give examples that match the input schema', () => {
    const inputs = { get_current_datetime: GetCurrentDatetimeInput, add_duration_to_datetime: AddDurationToDatetimeInput, set_reminder: SetReminderInput };
    for (const schema of TOOL_SCHEMAS) {
      assert.ok(schema.input_examples?.length, `${schema.name} has no examples`);
      for (const example of schema.input_examples ?? []) {
        inputs[schema.name as keyof typeof inputs].parse(example);
      }
    }
  });

  test('tell the model the types and allowed values', () => {
    const { duration, unit } = propertiesOf(addDurationToDatetimeSchema) as Record<string, { type: string; enum?: string[] }>;
    assert.equal(duration?.type, 'integer');
    assert.deepEqual(unit?.enum, ['seconds', 'minutes', 'hours', 'days', 'weeks', 'months', 'years']);
  });
});

describe('tool input schemas', () => {
  test('fill in defaults', () => {
    assert.deepEqual(GetCurrentDatetimeInput.parse({}), { date_format: 'YYYY-MM-DD HH:mm:ss' });
  });

  test('reject input of the wrong shape', () => {
    assert.equal(AddDurationToDatetimeInput.safeParse({ datetime: '2026-12-06', duration: 7, unit: 'fortnights' }).success, false);
    assert.equal(AddDurationToDatetimeInput.safeParse({ datetime: '2026-12-06', duration: '7', unit: 'days' }).success, false);
    assert.equal(AddDurationToDatetimeInput.safeParse({ datetime: '2026-12-06', duration: 7, unit: 'days', timezone: 'UTC' }).success, false);
  });
});
