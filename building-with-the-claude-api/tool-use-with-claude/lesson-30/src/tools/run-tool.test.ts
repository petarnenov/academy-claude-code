import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { reminders } from '../reminders.ts';
import { runTool } from './run-tool.ts';

const call = (name: string, input: unknown) => runTool({ id: 'toolu_1', name, input });

describe('runTool', () => {
  beforeEach(() => {
    reminders.length = 0;
  });

  test('returns the tool output as a tool_result', () => {
    assert.deepEqual(call('add_duration_to_datetime', { datetime: '2027-06-15', duration: 365, unit: 'days' }), {
      type: 'tool_result',
      tool_use_id: 'toolu_1',
      content: '2028-06-14 00:00:00',
    });
  });

  test('returns an input the tool rejects as an error the model can fix', () => {
    const result = call('set_reminder', { content: 'Call my mother', timestamp: '2020-01-01 09:00' });
    assert.equal(result.is_error, true);
    assert.match(String(result.content), /timestamp must be in the future/);
    assert.equal(reminders.length, 0);
  });

  test('returns input of the wrong shape as an error naming the argument', () => {
    const result = call('add_duration_to_datetime', { datetime: '2026-12-06', duration: 1.5, unit: 'fortnights' });
    assert.equal(result.is_error, true);
    assert.match(String(result.content), /duration/);
    assert.match(String(result.content), /unit/);
  });

  test('returns an unknown tool as an error listing the tools', () => {
    const result = call('delete_reminder', {});
    assert.equal(result.is_error, true);
    assert.match(String(result.content), /Available tools: get_current_datetime, add_duration_to_datetime, set_reminder/);
  });
});
