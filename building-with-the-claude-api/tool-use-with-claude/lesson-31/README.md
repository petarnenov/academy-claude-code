# Lesson 31 — The web search tool

This lesson follows [The web search tool](https://academy.claude.com/courses/building-with-the-claude-api/the-web-search-tool)
and continues from [lesson 30](../lesson-30/README.md). Both demos search for the latest Node.js 24 LTS
release and ask the model to cite its source.

## Run

Install dependencies with `npm install` from the repository root. Set `OLLAMA_API_KEY` in the
root `.env` file for live testing. The Claude demo uses `ANTHROPIC_API_KEY`.

From the repository root:

```sh
make -C building-with-the-claude-api/tool-use-with-claude/lesson-31 web-search-ollama
make -C building-with-the-claude-api/tool-use-with-claude/lesson-31 web-search-ollama QUESTION="Find the latest stable TypeScript release and give its official release notes."
make -C building-with-the-claude-api/tool-use-with-claude/lesson-31 web-search  # Claude version
make -C building-with-the-claude-api/tool-use-with-claude/lesson-31 test        # Local tests without API calls
```

## Claude runs the search on its server

In `src/web-search-claude.ts`, the request registers the course's `web_search_20250305` tool
with `max_uses: 3`. Anthropic runs the search. The CLI shows the query from `server_tool_use`,
the titles and URLs from `web_search_tool_result`, and the citations attached to the text blocks.
If the API returns `pause_turn`, the conversation loop sends the assistant's full response back
so the search can finish. The API also supports `allowed_domains` when you need to restrict results
to specific sites. See the [Claude Platform documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool).

## Ollama calls a function in our app

In `src/web-search-ollama.ts`, the model asks to call our `web_search` function with a query.
The app validates the query, calls Ollama's `webSearch` API, and sends the results back as a
tool message. Each snippet is capped at 2,000 characters, and each serialized tool result at
16,000 UTF-8 bytes, so multiple searches can share the model's context window. The model uses
those snippets to write an answer. The app allows up to three
search requests and prints the actual result URLs after the answer. That list includes all
returned sources, while the links in the answer identify the sources the model chose to cite.
See the [Ollama web search documentation](https://docs.ollama.com/capabilities/web-search).
