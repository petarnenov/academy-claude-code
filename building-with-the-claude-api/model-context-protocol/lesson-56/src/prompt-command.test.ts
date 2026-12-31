import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Prompt } from '@modelcontextprotocol/client';
import { parsePromptCommand } from './prompt-command.ts';

const PROMPTS: Prompt[] = [
  { name: 'format', arguments: [{ name: 'doc_id', required: true }] },
  { name: 'summarize', arguments: [{ name: 'doc_id', required: true }, { name: 'audience', required: true }] },
];

test('matches words to the prompt arguments in order', () => {
  assert.deepEqual(parsePromptCommand('/format plan.md', PROMPTS), { name: 'format', args: { doc_id: 'plan.md' } });
});

test('gives the rest of the line to the last argument', () => {
  assert.deepEqual(parsePromptCommand('/summarize plan.md new employees', PROMPTS), {
    name: 'summarize',
    args: { doc_id: 'plan.md', audience: 'new employees' },
  });
});

test('shows the usage when an argument is missing', () => {
  assert.throws(() => parsePromptCommand('/summarize plan.md', PROMPTS), /Usage: \/summarize <doc_id> <audience>/);
});

test('lists the available commands for an unknown one', () => {
  assert.throws(() => parsePromptCommand('/translate plan.md', PROMPTS), /Available: \/format <doc_id>/);
});
