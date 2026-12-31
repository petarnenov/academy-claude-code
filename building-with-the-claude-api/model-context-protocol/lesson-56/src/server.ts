import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createDocumentServer } from './document-server.ts';
import { createDocuments } from './documents.ts';

const documents = createDocuments();

serveStdio(() => createDocumentServer(documents));
