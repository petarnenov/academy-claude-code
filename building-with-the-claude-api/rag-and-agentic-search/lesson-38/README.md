# Lesson 38 — A Multi-Index RAG Pipeline

This lesson follows [A Multi-Index RAG pipeline](https://academy.claude.com/courses/building-with-the-claude-api/a-multi-index-rag-pipeline).
It combines [BM25 from lesson 37](../lesson-37/README.md) with
[vector search from lesson 36](../lesson-36/README.md). Both search methods use the same
handbook chunks and IDs.

## Run

Install dependencies with `npm install` from the repository root, then switch to this directory.
Indexing and retrieval use the installed `qwen3-embedding:0.6b` via the local Ollama server.
See [local embedding setup](../../../README.md#local-text-embeddings).

```sh
make index
make retrieve QUESTION="packages"
make retrieve QUESTION="parcels"
make rag-ollama
make rag  # Claude version
```

For answer generation, set `OLLAMA_API_KEY` or `ANTHROPIC_API_KEY` in the root `.env`,
depending on the target. Use Ollama for live model testing.

## How the two rankings become one

1. **Build both indexes.** Split the handbook once and write the text to SQLite FTS5 and
   the embeddings to a vector table in the same transaction. Use `make index STRATEGY=sentences`
   to rebuild both indexes with sentence chunks.
2. **Search both ways.** BM25 finds text containing query terms. Vector search embeds the
   question and ranks stored vectors by cosine distance. Each side returns up to three
   candidates, and the CLI shows both ranked lists.
3. **Fuse by rank.** Reciprocal rank fusion (RRF) gives each chunk `1 / (1 + rank)`
   for each list it appears in, counting ranks from 1. A chunk ranked first in both
   lists scores 1.0, while one ranked first in just one list scores 0.5. We use ranks
   because BM25 scores and cosine distances are on different scales.
4. **Generate.** Send the two highest-ranked distinct chunks to Claude or Ollama.
   The prompt asks the model to cite the excerpt IDs and say when the excerpts lack an answer.

Try **packages** to see a match from both indexes. Try **parcels** to see how semantic
search can retrieve the delivery section even when BM25 finds no matching term.
