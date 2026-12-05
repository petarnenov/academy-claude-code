# Lesson 5

System prompt.

Extends the lesson 4 chat with a system prompt that sets the model's role and answer style for
the whole conversation. Claude takes it as a separate `system` parameter; Ollama takes it as the
first message in the conversation, with `role: 'system'`.

## Run

```sh
make claude   # Claude Haiku (src/claude.ts)
make ollama   # Ollama Cloud gpt-oss:120b (src/ollama.ts)
```
