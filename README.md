# Academy Claude Code

Lessons from the Claude Code Academy course. Each lesson lives in its own folder and runs
the same program against two providers, side by side:

| Provider | Model | SDK | File |
| --- | --- | --- | --- |
| Anthropic | `claude-haiku-5-5` | `@anthropic-ai/sdk` | `src/claude.ts` |
| Ollama Cloud | `gpt-oss:120b` | `ollama` | `src/ollama.ts` |

## Lessons

| Folder | Topic |
| --- | --- |
| [lesson-03](lesson-03) | First message: one request, 500-token limit |
| [lesson-04](lesson-04) | Terminal chat that keeps the conversation history |
| [lesson-05](lesson-05) | System prompt that sets the role and answer style |
| [lesson-06](lesson-06) | Temperature: how focused or varied the answers are |
| [lesson-07](lesson-07) | Streaming: print the reply as it is generated, plus the AG-UI protocol |
| [lesson-08](lesson-08) | Structured output: answers as JSON validated against a schema |
| [lesson-11](lesson-11) | Prompt evaluation: score prompt versions on a dataset with code, frontier model and System One (Jev) graders behind model adapters |
| [lesson-17](lesson-17) | Prompt engineering: clear and direct, specific, XML tags and examples, each measured with the lesson 11 eval |
| [lesson-18](lesson-18) | Structured prompts with XML tags: a sales report from three data sources, with and without tags |
| [lesson-19](lesson-19) | Providing examples: zero-shot, one-shot and multi-shot prompts teach a labeling rule the prompt never states |
| [lesson-21](lesson-21) | Tool use, the reminder project: measures what the model cannot do without tools (time, date arithmetic, reminders) |
| [lesson-22](lesson-22) | Tool functions: the reminder project's three tools, with input validation and error messages the model can act on |
| [lesson-23](lesson-23) | Tool schemas following Anthropic's rules for tool definitions: descriptions, strict input schemas generated from Zod, input examples and `is_error` results |
| [lesson-24](lesson-24) | Handling message blocks: send the tools, read the text, thinking and tool_use blocks of the reply, keep them all in the history, and the same with Ollama |
| [lesson-25](lesson-25) | Sending tool results: run the tool calls, send the results back matched by id, and get the answer; several calls in one reply, and the same with Ollama |
| [lesson-26](lesson-26) | Multi-turn conversations with tools: a loop that runs tools until the model answers, and a terminal chat that sets reminders end to end |
| [lesson-29](lesson-29) | Fine-grained tool calling: stream tool input with `eager_input_streaming`, and handle invalid JSON before a tool runs |
| [lesson-30](lesson-30) | The text edit tool: inspect and edit local text files with Claude |
| [lesson-31](lesson-31) | The web search tool: search the live web and cite sources with Claude and Ollama |
| [lesson-32](lesson-32) | Introducing RAG: retrieve relevant handbook excerpts and answer with Claude or Ollama |
| [lesson-33](lesson-33) | Text chunking strategies: compare character windows, Markdown sections, and sentence groups |

Lesson numbers follow the course. Lessons 9 and 10 (a quiz and the evaluation theory) have no
code, and lesson 11 covers the whole evaluation section (course lessons 11 to 16). Lesson 26 also
covers lessons 27 and 28 (implementing multiple turns, using multiple tools).

## Requirements

- Node.js 24+ (runs `.ts` files natively)
- `make`
- `.env` in the repo root:

  ```sh
  ANTHROPIC_API_KEY=...
  OLLAMA_API_KEY=...   # Ollama Cloud
  TYPESAFE_API_KEY=... # optional: Jev grader in lesson 11
  ```

## Local text embeddings

Lessons that use embeddings share the installed `qwen3-embedding:0.6b` model across
their Claude and Ollama versions. The app calls `POST /api/embed` on the local Ollama
server at `http://localhost:11434`. Run `ollama list` to check the installed model.
Start the server with `ollama serve` if needed.

`OLLAMA_API_KEY` is used by the Ollama Cloud demos. Local embedding requests use the
local server. Run live model tests with Ollama.

## Usage

```sh
npm install          # once, from the repo root
npm run typecheck    # typecheck all lessons, from the repo root

cd lesson-03
make claude          # run the lesson with Claude
make ollama          # run the lesson with Ollama Cloud
```

Some lessons add their own targets, such as `make ag-ui` in lesson 7 or `make dataset` in
lessons 11 to 19, or `make tools`, `make schemas`, `make blocks`, `make results`, `make chat` and `make test` in lessons 22 to 26, or `make fine-grained` in lesson 29; see the lesson's README.

## Adding a lesson

1. Copy the lesson it builds on to `lesson-NN` (without `node_modules`).
2. In its `package.json`, rename the old lesson to `lesson-NN` in `name`, `description`, `homepage` and `repository.directory`.
3. Update its `README.md` and add it to the lessons table above.
4. Run `npm install` from the repo root to register the workspace.

## License

[MIT](LICENSE)
