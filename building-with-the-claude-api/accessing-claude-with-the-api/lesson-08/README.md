# Lesson 8

Structured output.

Extends the lesson 7 chat so the model answers with JSON in a fixed shape instead of free
text. The program can then read each field directly, without guessing where the answer ends.

The shape is a [Zod](https://zod.dev) schema in `src/schema.ts`, shared by both versions:

```json
{
  "answer": "A closure is a function that keeps access to the variables of its outer scope...",
  "keyTerms": ["closure", "lexical scope", "function"],
  "difficulty": "intermediate"
}
```

- **Claude** (`src/claude.ts`): `client.messages.parse(...)` with
  `output_config: { format: zodOutputFormat(TutorAnswerSchema) }`. The API constrains the reply
  to the schema, and the SDK checks it again and returns it as a typed `parsed_output`
  (`null` if the reply could not be parsed, for example when it was cut off by `max_tokens`).
- **Ollama** (`src/ollama.ts`): `client.chat({ ..., format: <JSON Schema> })`, with the JSON
  Schema generated from the Zod schema by `z.toJSONSchema(...)`. Ollama Cloud does not enforce
  `format` for `gpt-oss`: without help the model still answers in plain text. The lesson
  therefore also puts the schema in the system prompt and checks every reply with
  `TutorAnswerSchema.safeParse(...)`, printing an error instead of crashing when the reply is
  not valid JSON or has the wrong shape.

Streaming from lesson 7 is gone: a JSON object is only useful once it is complete, so each reply
is printed when it has fully arrived.

## Run

```sh
make claude   # Claude Haiku (src/claude.ts)
make ollama   # Ollama Cloud gpt-oss:120b (src/ollama.ts)
```
