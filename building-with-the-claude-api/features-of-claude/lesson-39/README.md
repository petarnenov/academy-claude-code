# Lesson 39 — Extended Thinking

This lesson follows [Extended thinking](https://academy.claude.com/courses/building-with-the-claude-api/extended-thinking).
It reuses two handbook excerpts from [lesson 38](../../rag-and-agentic-search/lesson-38/README.md)
as fixed context. The same question and excerpts go to each request so you can vary the effort setting.

## Run

Run `npm install` from the repository root. Set `OLLAMA_API_KEY` for Ollama Cloud or
`ANTHROPIC_API_KEY` for Claude in the root `.env`.

```sh
make -C building-with-the-claude-api/features-of-claude/lesson-39 thinking-ollama
make -C building-with-the-claude-api/features-of-claude/lesson-39 thinking
```

Add `QUESTION="..."` to try another question about the two excerpts. Each command makes two
requests, one at low effort and one at high effort. Use Ollama for live model testing.

## Compare the runs

The Academy example uses a manual thinking budget with Haiku 4.5. This demo uses Haiku 5.5,
so its Claude requests use adaptive thinking and vary the effort setting.

The demo prints elapsed time, the API's reported output token count, the amount of thinking
text returned in characters, and the final answer. Read those fields separately. Thinking
characters measure the returned text and can vary by provider. Latency and output vary across
runs. For the default question, guest Wi-Fi lasts until **6:30 p.m.** and package pickup closes
at **5:00 p.m.** Both facts are needed to answer the question about 5:15 p.m.

- **Claude Haiku 5.5** uses adaptive thinking with `output_config.effort`. The app requests
  summarized thinking and reads `thinking` and `text` blocks separately. Thinking counts
  toward the `max_tokens` limit. See the [Haiku 5.5 migration guide](https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide).
- **Ollama Cloud GPT-OSS** uses `think: 'low'` or `'high'`. The app reads
  `message.thinking` separately from `message.content`. See [Ollama thinking](https://docs.ollama.com/capabilities/thinking).
