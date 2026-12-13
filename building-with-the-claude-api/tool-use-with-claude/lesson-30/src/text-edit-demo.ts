import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const WORKSPACE_PROMPT = 'Use the text editor tools for file operations. /workspace contains the demo files and supports files directly inside it.';

export function setupTextEditDemo(
  question = 'Inspect /workspace/notes.md. Change Friday to Monday, insert "## Schedule" after the blank line, then read the updated file to verify it.',
) {
  const directory = mkdtempSync(join(tmpdir(), 'lesson-30-'));
  writeFileSync(join(directory, 'notes.md'), '# Release notes\n\nThe launch is scheduled for Friday.\n');
  console.log(`Demo files: ${directory}`);
  return { directory, question };
}
