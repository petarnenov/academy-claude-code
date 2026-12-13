# Lesson 33 — Text chunking strategies

[Lesson 32](../lesson-32/README.md) started with a handbook already split into sections.
Here the app reads [one Markdown document](handbook.md) and builds chunks from it. Both model
versions share the same chunking, retrieval, and prompt. The example follows
[Text chunking strategies](https://academy.claude.com/courses/building-with-the-claude-api/text-chunking-strategies).

| Strategy | How it splits the handbook | Trade-off |
| --- | --- | --- |
| `fixed` | Windows of up to 120 characters | Simple boundaries can cut through words and sentences. |
| `overlap` | 120-character windows with 35 characters repeated between neighbors | Can preserve more context near cuts and repeats some text. |
| `sections` | One chunk per Markdown `##` heading, including the heading | Preserves complete sections. Chunk lengths depend on the document. |
| `sentences` | Two sentences per group with one sentence of overlap, within each section | Preserves sentence boundaries and the heading. Chunk lengths still vary. |

Semantic chunking chooses boundaries based on changes in meaning. The runnable strategies in this lesson use
size, headings, or sentence boundaries. The [local embedding setup](../../../README.md#local-text-embeddings)
applies to lessons that use embeddings.

## Run

Install dependencies with `npm install` from the repository root. Inspect all four strategies
locally, with no API key:

```sh
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 chunks
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 chunks STRATEGY=overlap
```

Set `OLLAMA_API_KEY` in the root `.env` for live testing with Ollama Cloud.
The Claude version uses `ANTHROPIC_API_KEY`.

```sh
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 rag-ollama STRATEGY=fixed
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 rag-ollama STRATEGY=overlap
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 rag-ollama STRATEGY=sections
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 rag-ollama STRATEGY=sentences QUESTION="How long can I borrow a laptop?"
make -C building-with-the-claude-api/rag-and-agentic-search/lesson-33 rag STRATEGY=sections  # Claude version
```

The app ranks chunks by shared words with the question and sends up to two matches. It prints
the retrieved text before the answer. Keep the question the same when comparing strategies and
check whether the retrieved chunks contain the full rule. The default strategy is `sections`.
