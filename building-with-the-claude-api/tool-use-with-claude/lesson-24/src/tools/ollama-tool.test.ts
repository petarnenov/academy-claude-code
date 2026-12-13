import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDurationToDatetimeSchema } from './add-duration-to-datetime.ts';
import { toOllamaTool } from './ollama-tool.ts';

test('toOllamaTool moves the same name, description and schema into the function shape', () => {
  const { type, function: fn } = toOllamaTool(addDurationToDatetimeSchema);
  assert.equal(type, 'function');
  assert.equal(fn.name, 'add_duration_to_datetime');
  assert.equal(fn.description, addDurationToDatetimeSchema.description);
  assert.deepEqual(fn.parameters, addDurationToDatetimeSchema.input_schema);
});
