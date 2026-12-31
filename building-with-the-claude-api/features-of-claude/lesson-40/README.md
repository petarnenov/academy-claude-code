# Lesson 40 — Image Support

This lesson follows [Image support](https://academy.claude.com/courses/building-with-the-claude-api/image-support).
It sends the same image and question with two prompts, so you can compare a simple question
with a step-by-step method.

![Twelve marbles: five blue, four green and three red](images/marbles.png)

## Run

Run `npm install` from the repository root. Set `OLLAMA_API_KEY` for Ollama Cloud or
`ANTHROPIC_API_KEY` for Claude in the root `.env`.

```sh
make -C building-with-the-claude-api/features-of-claude/lesson-40 image-ollama
make -C building-with-the-claude-api/features-of-claude/lesson-40 image
```

Add `QUESTION="..."` to ask something else about counting the marbles. Each command makes two
requests, one per prompt. Use Ollama for live model testing.

## Compare the runs

The image was drawn for this lesson, so the correct answer is known: **12 marbles**, of which
**5 are blue, 4 are green and 3 are red**. Check both answers against it. The step-by-step prompt
asks the model to number each marble and count again in a different order.

In five test runs with `gemma4:31b`, both prompts always found 12 marbles. The simple prompt
reported four of each color every time. The step-by-step prompt got the colors right in four runs
and wrong in one, even though it claimed both counts matched. A better prompt helps, but a model's
own check still needs verifying.

The demo prints elapsed time, the API's reported input and output token counts, and the answer.
Input tokens cover the image and the prompt text. Latency and output vary across runs.

- **Claude Haiku 5.5** receives a user message with an `image` block followed by a `text` block.
  The image block holds base64 data and its `media_type`. Claude also accepts an image URL or a
  Files API `file_id`. An image costs about `⌈width / 28⌉ × ⌈height / 28⌉` tokens, so this
  800 × 600 image costs about 638. See [Vision](https://platform.claude.com/docs/en/build-with-claude/vision)
  for formats, size limits and costs.
- **Ollama Cloud Gemma 4** receives the base64 data in the message's `images` array, next to
  `content`. This lesson uses `gemma4:31b` because it needs a model with vision support.
  See [Ollama vision](https://docs.ollama.com/capabilities/vision).
