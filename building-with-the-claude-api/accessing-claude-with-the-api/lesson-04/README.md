# Lesson 4

Terminal chat that keeps the conversation history.

The API is stateless, so every user and assistant message is stored in `conversation` and sent again with each request. That is how the model remembers earlier turns. Type `exit` (or press Ctrl+D) to quit.

## Run

```sh
make claude   # Claude Haiku (src/claude.ts)
make ollama   # Ollama Cloud gpt-oss:120b (src/ollama.ts)
```
