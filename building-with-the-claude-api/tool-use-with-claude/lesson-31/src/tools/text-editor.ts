import type Anthropic from '@anthropic-ai/sdk';
import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { ToolInputError } from './tool-input-error.ts';

export const TEXT_EDITOR_TOOL = {
  type: 'text_editor_20250728',
  name: 'str_replace_based_edit_tool',
  max_characters: 10000,
} satisfies Anthropic.ToolTextEditor20250728;

// The demo uses a flat workspace with virtual absolute paths such as /workspace/notes.md.
const filePath = z.string().regex(/^(?:\/workspace\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*$/);
const lineNumber = z.number().int().positive();
export const editorInput = z.discriminatedUnion('command', [
  z.strictObject({
    command: z.literal('view'),
    path: z.union([filePath, z.literal('/workspace'), z.literal('/workspace/'), z.literal('.')]),
    view_range: z.tuple([lineNumber, z.union([lineNumber, z.literal(-1)])]).optional(),
  }),
  z.strictObject({ command: z.literal('create'), path: filePath, file_text: z.string() }),
  z.strictObject({ command: z.literal('str_replace'), path: filePath, old_str: z.string().min(1), new_str: z.string() }),
  z.strictObject({ command: z.literal('insert'), path: filePath, insert_line: z.number().int().nonnegative(), insert_text: z.string() }),
]);

function limitView(content: string): string {
  const max = TEXT_EDITOR_TOOL.max_characters;
  return content.length > max ? content.slice(0, max) + '\n[Output truncated. Use view_range to read specific lines.]' : content;
}

function edit(directory: string, input: z.output<typeof editorInput>): string {
  if (input.path === '/workspace' || input.path === '/workspace/' || input.path === '.') {
    if (input.command !== 'view' || input.view_range) throw new ToolInputError('Use view without a line range to list the workspace.');
    const files = readdirSync(directory, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort();
    return limitView(files.join('\n') || '(empty workspace)');
  }

  const path = join(directory, input.path.replace(/^\/workspace\//, ''));
  if (input.command === 'create') {
    writeFileSync(path, input.file_text, { flag: 'wx' });
    return `Created ${input.path}.`;
  }

  if (!lstatSync(path).isFile()) throw new ToolInputError('Choose a regular file in /workspace.');
  const content = readFileSync(path, 'utf8');

  if (input.command === 'str_replace') {
    const start = content.indexOf(input.old_str);
    if (start === -1) throw new ToolInputError('No exact match. Use view to check the file contents.');
    if (content.indexOf(input.old_str, start + 1) !== -1) {
      throw new ToolInputError('Multiple matches. Include surrounding text to select one occurrence.');
    }
    writeFileSync(path, content.slice(0, start) + input.new_str + content.slice(start + input.old_str.length));
    return `Replaced text in ${input.path}.`;
  }

  const lines = content.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  if (input.command === 'insert') {
    if (input.insert_line > lines.length) throw new ToolInputError(`Choose an insert_line from 0 to ${lines.length}.`);
    const before = lines.slice(0, input.insert_line).join('');
    const after = lines.slice(input.insert_line).join('');
    const separator = content.includes('\r\n') ? '\r\n' : '\n';
    const prefix = before && !before.endsWith('\n') ? separator : '';
    const suffix = after && !input.insert_text.endsWith('\n') ? separator : '';
    writeFileSync(path, before + prefix + input.insert_text + suffix + after);
    return `Inserted text in ${input.path}.`;
  }

  if (lines.length === 0 && !input.view_range) return '(empty file)';
  const [start, requestedEnd] = input.view_range ?? [1, -1];
  const end = requestedEnd === -1 ? lines.length : requestedEnd;
  if (start > end || end > lines.length) throw new ToolInputError(`Choose a line range within the file's ${lines.length} lines.`);
  return limitView(lines.slice(start - 1, end).map((line, index) => `${start + index}\t${line}`).join(''));
}

export function runTextEditorCalls(directory: string, reply: Pick<Anthropic.Message, 'content'>): Anthropic.ToolResultBlockParam[] {
  return reply.content.filter((block) => block.type === 'tool_use').map((block) => {
    if (block.name !== TEXT_EDITOR_TOOL.name) {
      return { type: 'tool_result', tool_use_id: block.id, content: `Unknown tool "${block.name}".`, is_error: true };
    }
    return runTextEditor(directory, block);
  });
}

export function runTextEditor(
  directory: string,
  { id, input }: Pick<Anthropic.ToolUseBlock, 'id' | 'input'>,
): Anthropic.ToolResultBlockParam {
  const result = { type: 'tool_result', tool_use_id: id } as const;
  try {
    return { ...result, content: edit(directory, editorInput.parse(input)) };
  } catch (error) {
    if (error instanceof z.ZodError) return { ...result, content: z.prettifyError(error), is_error: true };
    if (error instanceof ToolInputError) return { ...result, content: error.message, is_error: true };
    if (error instanceof Error && 'code' in error) {
      const content = error.code === 'ENOENT' ? 'File does not exist. Use view to list /workspace.'
        : error.code === 'EEXIST' ? 'File already exists. Use view before editing it.'
          : `File operation failed (${error.code}).`;
      return { ...result, content, is_error: true };
    }
    throw error;
  }
}
