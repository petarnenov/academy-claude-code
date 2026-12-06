import type Anthropic from '@anthropic-ai/sdk';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assistantMessage, userMessage } from './conversation.ts';

test('userMessage takes text or content blocks', () => {
  assert.deepEqual(userMessage('What time is it?'), { role: 'user', content: 'What time is it?' });
  const blocks: Anthropic.ContentBlockParam[] = [{ type: 'tool_result', tool_use_id: 'toolu_1', content: '17:05' }];
  assert.deepEqual(userMessage(blocks), { role: 'user', content: blocks });
});

test('assistantMessage keeps every block of the reply', () => {
  const content = [
    { type: 'thinking', thinking: 'The user wants the time.', signature: 'sig' },
    { type: 'text', text: 'Let me check the time.', citations: null },
    { type: 'tool_use', id: 'toolu_1', name: 'get_current_datetime', input: { date_format: 'HH:mm:ss' } },
  ] as Anthropic.ContentBlock[];
  const reply = { content } as Anthropic.Message;
  assert.deepEqual(assistantMessage(reply), { role: 'assistant', content });
});
