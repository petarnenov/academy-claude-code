# Lesson 34 — Text embeddings

[Lesson 33](../lesson-33/README.md) split an office handbook into chunks and found matches by
word overlap. This lesson uses the same handbook and chunking strategies to find matches by
meaning. It follows [Text embeddings](https://academy.claude.com/courses/building-with-the-claude-api/text-embeddings).

## Try it

Run `npm install` from the repository root, then switch to this lesson directory. The local
Ollama server at `http://localhost:11434` uses the project's installed `qwen3-embedding:0.6b`.
See [local embedding setup](../../../README.md#local-text-embeddings).

```sh
make embeddings
make embeddings QUESTION="How many guests can the Fern space accommodate?"
make rag-ollama
make rag STRATEGY=sentences  # Claude version
```

`make embeddings` prints the vector dimension, a few sample coordinates, and the ranked chunks.
It only calls the local embedding model. For answer generation, `make rag-ollama` uses
`OLLAMA_API_KEY` from the root `.env` and `make rag` uses `ANTHROPIC_API_KEY`.

## How the ranking works

1. Split the Markdown into chunks using the strategy from lesson 33. The default is `sections`.
2. Send the question and all chunks to the local [Ollama embedding API](https://docs.ollama.com/api/embed)
   in one batch. Each string becomes a vector, which is an ordered list of numbers. The query
   includes a short instruction describing the retrieval task.
3. Compute cosine similarity between the query vector and each chunk vector. Cosine similarity
   measures how closely the vectors point in the same direction. Higher scores rank first.
4. In the RAG demos, pass the top two excerpts to Claude or Ollama along with the question.
   The prompt asks for excerpt IDs as citations and for an explicit statement when evidence is missing.

The default question asks when “temporary wireless access” runs out. The relevant section calls
it “Guest Wi-Fi” and says that guest access expires after eight hours. A cosine score ranks
passages by similarity. An unrelated question still has a highest-scoring passage, so check the
retrieved text before treating it as evidence.
