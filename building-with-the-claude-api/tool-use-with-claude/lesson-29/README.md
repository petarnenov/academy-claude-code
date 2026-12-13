# Lesson 29

Fine-grained tool calling.

This lesson follows
[Fine grained tool calling](https://academy.claude.com/courses/building-with-the-claude-api/fine-grained-tool-calling)
from the Claude Academy course. It builds on [lesson 26](../lesson-26/README.md) and streams Claude's
tool calls. When you stream a tool call, Claude sends the tool's input in pieces, as
`input_json_delta` events. By default the API holds each top-level key of the input back until the
key is complete and valid, then sends it all at once. Fine-grained tool calling turns that check
off, so the pieces arrive as Claude writes them.

## The tool: `save_article`

The course's example tool (`src/article/save-article.ts`) takes a long `abstract` and a nested
`meta` object. That shape makes the buffering easy to see:

```json
{ "abstract": "This paper presents…", "meta": { "word_count": 124, "review": "This paper introduces…" } }
```

## Turning it on

`eager_input_streaming: true` goes on the tool definition, as in the course. It needs no beta
header:

```ts
client.messages.stream({ model, max_tokens, messages, tools: [{ ...saveArticleSchema, eager_input_streaming: true }] });
```

`make fine-grained` (`src/fine-grained-claude.ts`) sends the same request twice and prints each
piece of the input with the time it arrived. Here is one run with Claude Haiku 5.5, shortened:

```
=== Default: the API sends each top-level key once it is complete and valid ===
  7161 ms  ""
  7936 ms  "{\"abstr"
  7937 ms  "act\": \""
  …        (134 pieces of the abstract between 7937 and 7939 ms)
  8608 ms  ", \"meta"
  …        (the whole meta object at 8608 ms)
185 chunks, the first at 7161 ms, the last at 8608 ms

=== Fine-grained: eager_input_streaming sends the chunks as Claude writes them ===
  5302 ms  "{\"abstract\": \"Vector"
  5322 ms  " storage has become a foundational"
  5342 ms  " component of modern machine learning"
  …        (one piece about every 20 ms)
  6159 ms  "\", \"meta\": {\"word_count\": "
  6187 ms  "143, \"review\": \"The article"
  …
  6874 ms  "}"
76 chunks, the first at 5264 ms, the last at 6874 ms
```

- **Default:** nothing arrives while Claude writes the abstract. Then about 130 pieces arrive within
  2 ms, once the API has checked the `abstract` key. The same happens for the whole `meta` object.
  This explains the pauses and bursts the course describes.
- **Fine-grained:** the pieces are longer and arrive at a steady pace. `word_count` arrives before
  `review` is written, so the app no longer waits for the whole `meta` object.

## Handling invalid JSON

Without the API's check, the JSON can be invalid, as in the course's `"word_count": undefined`.
`src/eager-tool-input.ts` handles this before any tool runs:

| Case | Here |
| --- | --- |
| The SDK cannot parse the JSON. It parses a tool's input when the block ends, so the stream fails | `streamToolInput` returns `{ ok: false, error }` instead of throwing (the course's `try/except ValueError`). API errors, such as a rate limit, are still thrown |
| The SDK's parser is tolerant, so broken JSON can come back as a shorter object instead of an error | `checkToolInput` checks the input against the tool's Zod schema |
| `stop_reason` is `max_tokens` or `refusal`: the input can be cut off and still parse | `unfinishedToolInputReason`: that turn's tools do not run |
| Sending the broken input back so Claude can try again | `invalidJsonResult`: an `is_error` result with `{"INVALID_JSON": "…"}`, built with `JSON.stringify` so the quotes are escaped |

The tools from lesson 26 use strict tool use, so the JSON they get from Claude matches the schema.
The unit tests in `src/eager-tool-input.test.ts` therefore use a scripted stream to cover invalid
JSON.

## When to use it

Use it when the user should see a tool's input as it is written, or when the app should start on
part of the input early: a long document, file contents or code. Do not use it when the app has no
way to handle invalid JSON. For small inputs, such as the reminder tools, the default is enough.

## The same with Ollama

`make fine-grained-ollama` (`src/fine-grained-ollama.ts`): Ollama streams text and thinking, but a
tool call arrives in one chunk with its arguments already parsed. So there is nothing like
`eager_input_streaming` to turn on. Ollama has no strict tool use either, and the schema check
matters there. In both runs, gpt-oss:120b added keys the schema does not allow (`title`,
`keywords`, `sections`). Once it wrote `wordCount` instead of `word_count` and made `review` an
object:

```
The arguments do not match the schema:
✖ Unrecognized keys: "sections", "topics", "wordCount"
  → at meta
✖ Invalid input: expected number, received undefined
  → at meta.word_count
✖ Invalid input: expected string, received object
  → at meta.review
62 chunks in all; the tool call came whole in one of them.
```

## Run

```sh
make fine-grained          # the same tool call streamed with and without eager_input_streaming
make fine-grained-ollama   # the same with Ollama Cloud gpt-oss:120b
make fine-grained QUESTION="Write an article about solar sails and save it."
make chat                  # lesson 26: chat with Claude and the reminder tools
make test                  # tool, schema, conversation, loop and streamed-input tests
```

The other targets from lesson 26 (`chat-ollama`, `results`, `blocks`, `schemas`, `tools`,
`claude`, `ollama`) work as they did there.
