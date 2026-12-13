# Lesson 32 — Introducing Retrieval-Augmented Generation

RAG gives a model relevant excerpts from a document at the moment it answers a question.
This demo uses a fictional office handbook with four sections. It follows
[Introducing Retrieval Augmented Generation](https://academy.claude.com/courses/building-with-the-claude-api/introducing-retrieval-augmented-generation).

## Run

Run `npm install` from the repository root. Set `OLLAMA_API_KEY` in the root `.env` file for live
testing. The Claude version uses `ANTHROPIC_API_KEY`.

```sh
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-32 rag-ollama
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-32 rag-ollama QUESTION="How many people fit in the Fern meeting room?"
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-32 rag-ollama QUESTION="What is the vacation policy?"
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-32 rag  # Claude version
```

## From question to answer

1. **Retrieve.** The app matches question words against section keywords in
   [the handbook](src/handbook.ts). It takes up to two sections with the most matches.
2. **Augment.** The app adds those excerpts and their IDs to the user's question.
3. **Generate.** Claude or Ollama receives the same prompt and answers using the excerpts.
   The prompt asks the model to cite the supporting IDs.

The default question asks how long a laptop can be borrowed. The app prints the selected
`[equipment-loans]` excerpt, and the model can answer **three business days** from that text.
A vacation question has zero matches, so the app prints that it has insufficient information
and skips the model call.

The handbook sections are already prepared as chunks. This demo uses English keyword matching
to make the retrieval step visible. A synonym absent from the keywords can miss a relevant
section. Larger collections benefit from choosing chunk boundaries and retrieval methods that
fit the documents. Lessons that use embeddings follow the
[local Ollama setup](../../../README.md#local-text-embeddings).
