# Academy Claude Code

TypeScript lessons from Claude Academy, with examples for Claude and Ollama.

| Role | Model | Runs on |
| --- | --- | --- |
| Answer generation | `claude-haiku-5-5` | Anthropic API |
| Answer generation and live model tests | `gpt-oss:120b` / `gpt-oss:120b-cloud`, depending on the lesson | Ollama Cloud |
| Image and PDF page input and live model tests in lessons 40 and 41 | `gemma4:31b` | Ollama Cloud |
| Text embeddings for both answer providers | `qwen3-embedding:0.6b` | Local Ollama |

## Courses

- [Building with the Claude API](building-with-the-claude-api/README.md)

Lessons are organized as `<course>/<topic>/lesson-NN`. The course index lists the topics and their lessons.

## Requirements

- Node.js 24+ (runs `.ts` files natively)
- `make`
- For demos that call a cloud API, set the relevant key in the root `.env`:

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

The [course index](building-with-the-claude-api/README.md) links to each lesson's README and its
available targets.

### RAG example

[Lesson 38](building-with-the-claude-api/rag-and-agentic-search/lesson-38/README.md) combines
BM25 and vector search. From the repository root, enter the lesson directory:

```sh
cd building-with-the-claude-api/rag-and-agentic-search/lesson-38
make index
make retrieve QUESTION="parcels"
make rag-ollama
```

Indexing and retrieval use SQLite and the local embedding model. The final command calls
Ollama Cloud to generate an answer from the retrieved excerpts.

## Adding a lesson

1. Create `<course>/<topic>/lesson-NN` under the matching Claude Academy topic. Bring over
   the files the new lesson needs.
2. Update the lesson name and description in its `package.json`. Set `homepage` and
   `repository.directory` to the new lesson path.
3. Write the lesson README and add a link under its topic in the course README.
4. Run `npm install` from the repo root to register the workspace.

## License

[MIT](LICENSE)
