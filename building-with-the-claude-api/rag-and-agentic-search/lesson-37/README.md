# Lesson 37 — BM25 Lexical Search

This lesson follows [BM25 lexical search](https://academy.claude.com/courses/building-with-the-claude-api/bm25-lexical-search).
It reuses the handbook, chunking, and answer generators from [lesson 36](../lesson-36/README.md).
Retrieval now uses SQLite FTS5 to find chunks containing query terms and rank them with BM25.

## Run

Run `npm install` from the repository root, then switch to this directory.

```sh
make index
make retrieve QUESTION="packages"
make retrieve QUESTION="parcels"
make rag-ollama
make rag  # Claude version
```

Indexing and retrieval run locally in SQLite. They need no model or API key. To generate an
answer, set `OLLAMA_API_KEY` for `make rag-ollama` or `ANTHROPIC_API_KEY` for `make rag` in the
root `.env`. Use Ollama for live model testing.

## How it works

1. **Index.** Split the Markdown into chunks and write each chunk's ID and text to an FTS5
   virtual table in `handbook-bm25.sqlite`. Rebuild after changing the handbook or `STRATEGY`.
2. **Match.** Extract distinct terms from the question, ignore common English words, and look
   up chunks containing any remaining term. The CLI prints the actual search terms.
3. **Rank.** BM25 weighs term rarity, the frequency of each term in the chunk, and chunk
   length. SQLite's `bm25()` uses lower scores for better matches. The demo returns up to two
   chunks. See [SQLite FTS5](https://www.sqlite.org/fts5.html#the_bm25_function).
4. **Answer.** Both model variants receive the same retrieved excerpts and their IDs. If
   no terms match, the app reports insufficient information and skips the model call.

The handbook uses “packages” and “collect”. Search for **packages** and then **parcels**
to see how word choice affects lexical retrieval. A query may still find the right excerpt
through another matching term, such as **collect**.
