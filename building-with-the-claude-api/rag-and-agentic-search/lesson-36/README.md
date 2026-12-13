# Lesson 36 — Implementing the RAG Flow

This lesson follows [Implementing the RAG flow](https://academy.claude.com/courses/building-with-the-claude-api/implementing-the-rag-flow).
It takes the handbook pipeline from [lesson 35](../lesson-35/README.md) and implements its
vector store with SQLite. The store keeps each chunk's ID, original text, and vector together
so a search can return the text needed to answer the question.

## Run

Install dependencies with `npm install` from the repository root, then switch to this directory.
Indexing and retrieval use the installed `qwen3-embedding:0.6b` through the local Ollama server.
See [local embedding setup](../../../README.md#local-text-embeddings).

```sh
make index
make retrieve QUESTION="Where do I pick up packages?"
make rag-ollama
make rag  # Claude version
```

The first two commands use local Ollama and Node's built-in SQLite module. Answer generation
uses `OLLAMA_API_KEY` for `make rag-ollama` or `ANTHROPIC_API_KEY` for `make rag` from the root `.env`.

## From Markdown to answer

1. **Split and embed.** Split the handbook by Markdown sections by default and embed the
   chunks in one batch.
2. **Store.** Save the chunk IDs, source text, and vectors in `handbook.sqlite`. A rebuild
   replaces the rows in a single transaction. Use `make index STRATEGY=sentences` to try
   different chunk boundaries.
3. **Embed the question.** Generate one query vector with the same local model. Ollama
   returns L2-normalized vectors, so this step needs no additional normalization.
4. **Retrieve.** A SQL query computes cosine distance using the JavaScript function registered
   with SQLite, sorts by ascending distance, and returns the two closest chunks. This demo
   performs an exact scan over the stored vectors.
5. **Generate.** Pass the two source texts and IDs to Claude or Ollama and ask for an answer
   supported by those excerpts. Use `make retrieve` to inspect the ranking before generation.
