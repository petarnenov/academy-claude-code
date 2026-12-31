# Lesson 56 — Prompts in the Client

This lesson follows [Prompts in the client](https://academy.claude.com/courses/building-with-the-claude-api/prompts-in-the-client).
An MCP server offers tested prompts for working with documents. The client lists them, fills in the
arguments you type, and sends the resulting messages to the model.

## Run

Run `npm install` from the repository root. Set `OLLAMA_API_KEY` for Ollama Cloud or
`ANTHROPIC_API_KEY` for Claude in the root `.env`.

```sh
make -C building-with-the-claude-api/model-context-protocol/lesson-56 prompts-ollama
make -C building-with-the-claude-api/model-context-protocol/lesson-56 prompts
make -C building-with-the-claude-api/model-context-protocol/lesson-56 test
```

The first two commands start the MCP server themselves and run `/format plan.md`. Add `COMMAND` to
run something else:

```sh
make -C building-with-the-claude-api/model-context-protocol/lesson-56 prompts-ollama COMMAND="/summarize plan.md new employees"
```

| Command | What it does |
| --- | --- |
| `/format <doc_id>` | Rewrites the document in Markdown and saves it |
| `/summarize <doc_id> <audience>` | Summarizes the document for an audience, without changing it |

The documents are `plan.md` and `visitors.md`. They are kept in memory, so every run starts with the
original text. Use Ollama for live model testing. The `test` command calls no model.

## Follow the prompt

1. **List.** `listPrompts()` in [mcp-client.ts](src/mcp-client.ts) returns each prompt's name,
   description and arguments. The demo prints them as slash commands.
2. **Fill in.** [prompt-command.ts](src/prompt-command.ts) matches the words you type to the prompt's
   arguments. A missing argument stops the run and shows the usage.
3. **Get.** `getPrompt(name, args)` asks the server for the prompt. The server checks the arguments,
   puts them in the text and returns a list of messages.
4. **Send.** The messages go to the model together with the server's tools. The prompt contains only
   the document ID, so the model calls `read_document` to get the text. The client runs each tool
   call on the server and returns the result, until the model answers.

The user chooses a prompt; the model chooses a tool. The prompt wording stays in
[document-server.ts](src/document-server.ts), so improving it needs no change in the client.

## Check the result

A correct `/format` run calls `read_document` and then `edit_document`. Check that the answer keeps
the three phases with their dates and owners, the three tasks before the move, the budget and the risk.

Test a prompt several times before you rely on it. With the first wording of `format`, `gpt-oss:120b`
skipped the save in one of five runs, although its answer looked complete. The current wording says
that the changes are lost without a save. With it, all 20 test runs saved the document.

## Compare the providers

Both versions use the same MCP server, client and prompts. Only the model request differs:

- **Claude Haiku 5.5** receives each tool's schema as `input_schema`. It asks for tools in `tool_use`
  blocks, and the results go back in one user message as `tool_result` blocks with matching IDs. See
  [Tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview).
- **Ollama Cloud GPT-OSS 120B** receives the schema as `parameters`. It asks for tools in
  `tool_calls`, and each result goes back as a `tool` message. See
  [Ollama tool calling](https://docs.ollama.com/capabilities/tool-calling).

The server and client use version 2 of the
[MCP TypeScript SDK](https://ts.sdk.modelcontextprotocol.io/v2/) and communicate over stdio. The
course uses the Python SDK, where the same methods are `list_prompts` and `get_prompt`.
