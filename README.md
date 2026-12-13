# Academy Claude Code

TypeScript lessons from Claude Academy, with examples for Claude and Ollama.

| Provider | Model | SDK | File |
| --- | --- | --- | --- |
| Anthropic | `claude-haiku-5-5` | `@anthropic-ai/sdk` | `src/claude.ts` |
| Ollama Cloud | `gpt-oss:120b` | `ollama` | `src/ollama.ts` |

## Courses

- [Building with the Claude API](building-with-the-claude-api/README.md)

Lessons are organized as `<course>/<topic>/lesson-NN`. The course index lists the topics and their lessons.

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

cd building-with-the-claude-api/accessing-claude-with-the-api/lesson-03
make claude          # run the lesson with Claude
make ollama          # run the lesson with Ollama Cloud
```

Some lessons add their own targets, such as `make ag-ui` in lesson 7 or `make dataset` in
lessons 11 to 19, or `make tools`, `make schemas`, `make blocks`, `make results`, `make chat` and `make test` in lessons 22 to 26, or `make fine-grained` in lesson 29; see the lesson's README.

## Adding a lesson

1. Create `<course>/<topic>/lesson-NN` under the matching Claude Academy topic. Bring over
   the files the new lesson needs.
2. Update the lesson name and description in its `package.json`. Set `homepage` and
   `repository.directory` to the new lesson path.
3. Write the lesson README and add a link under its topic in the course README.
4. Run `npm install` from the repo root to register the workspace.

## License

[MIT](LICENSE)
