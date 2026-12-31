import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { InMemoryTransport } from '@modelcontextprotocol/client';
import { createDocumentServer } from './document-server.ts';
import { McpClient } from './mcp-client.ts';

let client: McpClient;
let documents: Map<string, string>;

beforeEach(async () => {
  documents = new Map([['plan.md', 'Move on Monday.']]);
  client = new McpClient();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createDocumentServer(documents).connect(serverTransport);
  await client.connect(clientTransport);
});

afterEach(() => client.close());

test('lists the prompts with their arguments', async () => {
  const prompts = await client.listPrompts();
  assert.deepEqual(
    prompts.map(({ name, arguments: args = [] }) => [name, args.map((arg) => arg.name)]),
    [['format', ['doc_id']], ['summarize', ['doc_id', 'audience']]],
  );
});

test('gets chat messages with the arguments filled in', async () => {
  const [message, ...others] = await client.getPrompt('summarize', { doc_id: 'plan.md', audience: 'new employees' });
  assert.equal(others.length, 0);
  assert.equal(message.role, 'user');
  assert.match(message.content, /plan\.md for this audience: new employees/);
});

test('rejects a prompt request without a required argument', async () => {
  await assert.rejects(client.getPrompt('format', {}), /doc_id/);
});

test('edits a document through a tool', async () => {
  const output = await client.callTool('edit_document', { doc_id: 'plan.md', content: '# Move' });
  assert.equal(output.isError, false);
  assert.equal(documents.get('plan.md'), '# Move');
});

test('reports an unknown document as a tool error', async () => {
  const output = await client.callTool('read_document', { doc_id: 'missing.md' });
  assert.equal(output.isError, true);
  assert.match(output.text, /missing\.md not found/);
});
