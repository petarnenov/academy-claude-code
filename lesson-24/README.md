# Lesson 24

Handling message blocks.

With tools in the request, Claude's reply is no longer a single text block: it is a list of
blocks, and a `tool_use` block asks the app to run a tool. This lesson follows
[Handling message blocks](https://academy.claude.com/courses/building-with-the-claude-api/handling-message-blocks)
from the Claude Academy course: it sends the tool schemas from [lesson 23](../lesson-23/README.md)
with a request, reads the blocks of the reply, keeps all of them in the conversation history and
runs the tool the model asks for. Sending the result back is the next lesson.

## The tool use flow

1. Send the user's message with the tool schemas (`tools: TOOL_SCHEMAS`).
2. **Receive an assistant message with several blocks**: this lesson.
3. **Run the tool from the `tool_use` block**: this lesson.
4. Send the tool result back with the whole conversation: next lesson.
5. Receive the final answer.

## The blocks of a reply

`make blocks` asks "What is the exact time, formatted as HH:MM:SS?" and prints each block:

```
stop_reason: tool_use
[0] tool_use: id toolu_01RGb7…, name get_current_datetime, input {"date_format":"HH:mm:ss"}
```

| Block | What it holds |
| --- | --- |
| `text` | What Claude says to the user, such as "Let me check the time." |
| `tool_use` | `id` (the tool result must refer to it), `name` of the tool, `input` that matches the tool's `input_schema` |
| `thinking` | Claude's reasoning and a `signature` |

`stop_reason: "tool_use"` tells the app that the model is waiting for a tool result.

## Differences from the course, and why

The course shows a reply with a text block, "I can help you find out the current time. Let me find
that information for you", followed by the tool_use block. Claude Haiku 5.5 replies differently:

| Question | Course | Claude Haiku 5.5 (default settings) |
| --- | --- | --- |
| "What is the exact time, formatted as HH:MM:SS?" | `text` + `tool_use` | `tool_use` only |
| "Set a reminder for my doctor's appointment. It's a week from Thursday." | Not shown | `thinking` (empty text) + `tool_use` |

**Why.** The course was most likely recorded with thinking off, so the model's
reasoning before a tool call ("let me find that information") was written as a visible `text`
block. Claude Haiku 5.5 has adaptive thinking on by default (effort `medium`): that reasoning now
goes into a `thinking` block instead, and on a simple question the model skips both and calls the
tool directly. The same question with three thinking settings, two runs each, shows it:

| Request setting | "What is the exact time…" | "Set a reminder… a week from Thursday" |
| --- | --- | --- |
| Default (adaptive thinking, `display: "omitted"`) | `tool_use` | `thinking` with empty text + `tool_use` |
| `thinking: { type: 'adaptive', display: 'summarized' }` | `tool_use` | `thinking`: "I need the current date and weekday before I can work out 'a week from Thursday'…" + `tool_use` |
| `thinking: { type: 'disabled' }` | `tool_use` | `text`: "I'll work out the date first. Let me get the current date and weekday." + `tool_use` |

With thinking disabled, the course's text block comes back. With thinking on, the same sentence
is in the `thinking` block.

**Why the thinking text is empty.** On Claude Haiku 5.5, `thinking.display` defaults to
`"omitted"`: the block comes back with an empty `thinking` field and only a `signature`. Claude
Haiku 4.5 returned a summary. Set `display: "summarized"` to see a summary of the reasoning; the
model thinks, and is billed, the same either way.

**What this changes for the app:**

- **Do not expect a text block** before a tool call: read the `tool_use` blocks and
  `stop_reason`, not the text.
- **Keep `thinking` blocks, even empty ones,** and send them back unchanged with the tool
  results. A serializer that drops empty blocks removes the reasoning.
- **Keep the history append-only.** A Claude Haiku 5.5 thinking block stays valid only while
  everything sent before it is unchanged: editing an earlier message, the system prompt or the
  tools can make the API reject the request. `assistantMessage` and `userMessage` only build new
  messages to append.
- **To show users what the model is doing**, set `display: "summarized"` and render the thinking
  summaries, or ask in the system prompt for a sentence before each tool call.

Sources: [Extended thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)
and [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)
in the Claude docs.

## Keeping every block in the history

The API keeps no history: the app sends the whole conversation with every request. With tools,
the assistant message must keep **all** of its blocks (`src/conversation.ts`):

```ts
export const assistantMessage = ({ content }: Anthropic.Message): Anthropic.MessageParam => ({
  role: 'assistant',
  content,
});
```

Keeping only the text, as a text-only chat would, loses the `tool_use` block that the next
request's `tool_result` answers, and the API rejects a `tool_result` without its `tool_use`.
`userMessage` now takes text or a list of content blocks, since the tool result goes back in a
user message. These are the course's `add_user_message` and `add_assistant_message`, updated for
multi-block content; they return the message instead of appending to a list.

## Running the tool call

Each `tool_use` block goes to `runTool` from lesson 23, which validates the input, runs the tool
function and returns the `tool_result` for the next request:

```
get_current_datetime({"date_format":"HH:mm:ss"})
  -> {"type":"tool_result","tool_use_id":"toolu_01RGb7…","content":"17:54:19"}
```

## The same with Ollama

`make blocks-ollama` sends the same question and tools to gpt-oss:120b. Ollama has no content
blocks:

| | Claude | Ollama |
| --- | --- | --- |
| Tool definition | `{ name, description, input_schema }` | `{ type: 'function', function: { name, description, parameters } }`, converted by `toOllamaTool` |
| Text | `text` blocks | `message.content` |
| Reasoning | `thinking` blocks with a signature | `message.thinking` |
| Tool calls | `tool_use` blocks | `message.tool_calls`, each with `function.name` and `function.arguments` |
| The model waits for a tool | `stop_reason: "tool_use"` | `done_reason: "stop"` with `tool_calls` |
| History | Append `{ role: 'assistant', content: response.content }` | Append `response.message` |

Ollama has no strict mode, so `runTool` validating the input with Zod matters here. Ollama Cloud
sends an `id` with each tool call, though the `ollama` package's `ToolCall` type does not
declare it yet.

## Run

```sh
make blocks          # Claude: the reply blocks, the history and the tool run (src/message-blocks-claude.ts)
make blocks-ollama   # the same with Ollama Cloud gpt-oss:120b (src/message-blocks-ollama.ts)
make blocks QUESTION="Remind me to call my mother in 3 hours."   # ask something else
make test            # tool, schema, conversation and Ollama tool tests
make schemas         # print the tool schemas and count the tokens they add
make tools           # call each tool function with valid and invalid input
make claude          # the lesson 21 eval, unchanged until the tool loop is complete
make ollama
```
