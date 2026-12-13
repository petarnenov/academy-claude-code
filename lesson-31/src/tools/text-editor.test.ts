import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runTextEditorCalls, TEXT_EDITOR_TOOL } from './text-editor.ts';

test('the text editor applies commands in order and leaves the file intact on rejected edits', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'lesson-30-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = '/workspace/notes.md';
  const call = (input: unknown) => runTextEditorCalls(directory, {
    content: [{ type: 'tool_use', id: 'toolu_test', name: TEXT_EDITOR_TOOL.name, input, caller: { type: 'direct' } }],
  })[0];

  assert.equal(call({ command: 'create', path, file_text: 'Friday\nFriday\n' }).is_error, undefined);
  const rejected = call({ command: 'str_replace', path, old_str: 'Friday', new_str: 'Monday' });
  assert.equal(rejected.tool_use_id, 'toolu_test');
  assert.equal(rejected.is_error, true);
  assert.match(String(rejected.content), /Multiple matches/);
  assert.equal(call({ command: 'create', path, file_text: 'overwrite' }).is_error, true);
  assert.equal(call({ command: 'view', path: '/workspace/../notes.md' }).is_error, true);
  assert.equal(readFileSync(join(directory, 'notes.md'), 'utf8'), 'Friday\nFriday\n');

  assert.equal(call({ command: 'str_replace', path, old_str: 'Friday\nFriday', new_str: 'Monday' }).is_error, undefined);
  assert.equal(call({ command: 'insert', path, insert_line: 0, insert_text: '# Schedule' }).is_error, undefined);
  assert.equal(call({ command: 'view', path, view_range: [2, -1] }).content, '2\tMonday\n');
  assert.equal(call({ command: 'view', path: '/workspace' }).content, 'notes.md');
});
