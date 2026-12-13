# Academy lessons

- Provide both Claude and Ollama versions of each lesson.
- Use only Ollama for live model testing. Local tests and type checks can cover both versions.
- For lessons that use text embeddings, share the already installed `qwen3-embedding:0.6b`
  model between the Claude and Ollama versions. Call it through the local Ollama server
  at `http://localhost:11434`. Reuse the installed model.
