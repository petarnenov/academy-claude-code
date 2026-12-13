# Lesson 6

Temperature.

Extends the lesson 5 chat with a temperature setting. Temperature controls how random the
model's word choice is: low values (close to `0`) give focused, repeatable answers, high values
give more varied and creative ones.

- **Ollama** (`src/ollama.ts`): set inside `options`, next to `num_predict`. The lesson uses
  `0.2`; change `TEMPERATURE` and ask the same question a few times to see the difference.
- **Claude** (`src/claude.ts`): the Claude API no longer accepts `temperature`, `top_p` or
  `top_k` (since API version `2026-10-21`, which `@anthropic-ai/sdk` 1.x sends). A request
  with them fails with `temperature: Extra inputs are not permitted`, so the Claude version
  stays the same as lesson 5.

## Temperature vs effort

Claude's `output_config.effort` (`low` | `medium` | `high` | `xhigh` | `max`) is often
mistaken for a replacement, but it controls something different:

| | Temperature (Ollama) | Effort (Claude) |
| --- | --- | --- |
| Controls | How random the choice of each next word is | How much the model thinks before answering |
| Low value | Same question → nearly the same answer | Short reasoning, fast and cheap |
| High value | Same question → more varied, creative answers | Deeper reasoning, slower, more tokens |
| Changes | Style and variety of the wording | Quality on hard tasks, cost and latency |

In short: temperature decides *how differently* the model says things; effort decides *how hard*
it thinks. To get more varied or more focused answers from Claude, say so in the system prompt
(for example "give three different options" or "answer the same way every time").

## Run

```sh
make claude   # Claude Haiku (src/claude.ts)
make ollama   # Ollama Cloud gpt-oss:120b (src/ollama.ts)
```
