import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

const docId = z.string().describe('ID of the document, for example plan.md');

export function createDocumentServer(documents: Map<string, string>): McpServer {
  const server = new McpServer({ name: 'documents', version: '1.0.0' });
  registerTools(server, documents);
  registerPrompts(server);
  return server;
}

function registerTools(server: McpServer, documents: Map<string, string>): void {
  const requireDocument = (id: string): string => {
    const content = documents.get(id);
    if (content === undefined) throw new Error(`Document ${id} not found. Available: ${[...documents.keys()].join(', ')}`);
    return content;
  };

  server.registerTool(
    'read_document',
    { description: 'Read the full text of a document.', inputSchema: z.object({ doc_id: docId }) },
    async ({ doc_id }) => textResult(requireDocument(doc_id)),
  );
  server.registerTool(
    'edit_document',
    {
      description: 'Replace the full text of an existing document.',
      inputSchema: z.object({ doc_id: docId, content: z.string().describe('The complete new text of the document') }),
    },
    async ({ doc_id, content }) => {
      requireDocument(doc_id);
      documents.set(doc_id, content);
      return textResult(`Saved ${doc_id}.`);
    },
  );
}

function registerPrompts(server: McpServer): void {
  server.registerPrompt(
    'format',
    { description: 'Rewrite a document in Markdown and save it.', argsSchema: z.object({ doc_id: docId }) },
    ({ doc_id }) => userPrompt(`Reformat the document ${doc_id} in Markdown.

1. Read it with the read_document tool.
2. Add headings, bullet points and tables where they make the text easier to scan. Keep every fact, and add none.
3. Save the new version with the edit_document tool. Do this before you reply, or the changes are lost.
4. After the tool confirms the save, reply with the final version only. Do not explain your changes.`),
  );
  server.registerPrompt(
    'summarize',
    {
      description: 'Summarize a document for a given audience.',
      argsSchema: z.object({ doc_id: docId, audience: z.string().describe('Who the summary is for') }),
    },
    ({ doc_id, audience }) => userPrompt(`Summarize the document ${doc_id} for this audience: ${audience}.

Read it with the read_document tool. Reply with at most three bullet points that matter to this audience.
Use only facts from the document. Do not change the document.`),
  );
}

function textResult(text: string) {
  return { content: [{ type: 'text' as const, text }] };
}

function userPrompt(text: string) {
  return { messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] };
}
