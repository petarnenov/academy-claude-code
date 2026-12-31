# Lesson 45 — Prompt Caching in Action

This lesson follows [Prompt caching in action](https://academy.claude.com/courses/building-with-the-claude-api/prompt-caching-in-action).
A front desk assistant sends the same [tools](src/tools.ts) and [system prompt](src/handbook.ts) with
every question. The demo shows how much of that repeated prompt the model reads from the cache, and
what happens when part of it changes.

## Run

Run `npm install` from the repository root. Set `OLLAMA_API_KEY` for Ollama Cloud or
`ANTHROPIC_API_KEY` for Claude in the root `.env`.

```sh
make -C building-with-the-claude-api/features-of-claude/lesson-45 caching-ollama
make -C building-with-the-claude-api/features-of-claude/lesson-45 caching
make -C building-with-the-claude-api/features-of-claude/lesson-45 test
```

Each of the first two commands makes four requests, one after another. Add `QUESTION="..."` to
replace the question in the last three. Use Ollama for live model testing. The `test` command checks
where the Claude cache breakpoints go and calls no model.

The model may ask for a tool. The demo prints the tool's name but does not run it.

## Compare the requests

A cache read needs an identical start of the prompt. Everything after the first difference is
processed again.

| Request | Expected with Claude | Measured with Ollama |
| --- | --- | --- |
| First request | Writes the tools and system prompt | 5% read |
| Same tools and system prompt, new question | Reads both | 97–98% read |
| Text added at the start of the system prompt | Reads the tools, writes the system prompt | 47–48% read |
| Last tool description changed | Writes both again | 40–41% read |

The Ollama figures come from six live runs with prompts of about 1,260 tokens. The Claude column
follows the documented rules and was not measured here.

The demo puts a unique session ID in the first tool's description. Without it, a second run within a
few minutes could read the first run's cache. In a real app, keep such changing values out of the
tools and system prompt, or put them after the cached part.

The demo also prints elapsed time, but the prompt is short and network time varies, so use the token
counts to judge the cache.

## Compare the providers

- **Claude Haiku 5.5** caches what you mark. [cache-breakpoints.ts](src/cache-breakpoints.ts) adds
  `cache_control` to a copy of the last tool and to the system prompt block. Claude processes tools
  first, then the system prompt, then the messages, so each breakpoint covers everything before it.
  - The cache lasts five minutes by default, and each read renews it.
  - A write costs 1.25 times the base input price; a read costs 10% of it.
  - Haiku 5.5 needs at least 512 tokens up to a breakpoint. A shorter prompt returns no error, only
    zeros in both cache fields.
  - `input_tokens` leaves out cached tokens, so the demo adds `cache_read_input_tokens` and
    `cache_creation_input_tokens` to show the full prompt size.

  See [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).
- **Ollama Cloud GPT-OSS 120B** caches automatically, with no breakpoints to set. The response reports
  cached tokens in `prompt_eval_cached_count`, which are already part of `prompt_eval_count`. It does
  not report cache writes. A changed last tool still gets a partial read because the cache can match
  up to the first difference, not only up to a breakpoint. See
  [Ollama usage](https://docs.ollama.com/api/usage).
