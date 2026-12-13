# Lesson 35 — The Full RAG Flow

[Lesson 34](../lesson-34/README.md) embedded the handbook and question together.
This lesson builds the handbook index once and reuses it across questions. It follows
[The full RAG flow](https://academy.claude.com/courses/building-with-the-claude-api/the-full-rag-flow).

## Run

Install dependencies with `npm install` from the repository root, then switch to this directory.
The indexing and retrieval steps use the installed `qwen3-embedding:0.6b` through the local
Ollama server at `http://localhost:11434`. See [local setup](../../../README.md#local-text-embeddings).

```sh
make index
make retrieve
make retrieve QUESTION="Where do I pick up packages?"
make rag-ollama
make rag  # Claude version
```

`make index` and `make retrieve` only call local Ollama. Answer generation also requires
`OLLAMA_API_KEY` for `make rag-ollama` or `ANTHROPIC_API_KEY` for `make rag` in the root `.env`.

## What happens at each step

1. **Index the handbook.** Read the Markdown, split it into chunks, embed the chunks in one
   batch, and save their IDs, text, and vectors to `handbook-index.json`. This small local
   file is the demo's vector index. It uses a linear scan for search.
2. **Embed the question.** Load the saved index and embed only the new question with the same model.
3. **Retrieve.** Rank the indexed vectors by cosine distance, calculated as
   `1 - cosine similarity`. Lower distance means a closer match. The CLI shows both scores
   and the top two excerpts.
4. **Augment and generate.** Put the selected excerpts in the prompt with the question. Claude
   or Ollama generates the answer and is asked to cite the excerpt IDs. The default question
   should find the Guest Wi-Fi section and answer that access expires after eight hours.

Rebuild the index after editing the handbook or changing its chunking strategy. For example,
`make index STRATEGY=sentences` replaces the index with sentence chunks. Both answer providers
read the same index.
