# Lesson 25

Sending tool results.

After Claude asks for a tool, the app runs it and sends the result back; Claude then answers from
the result. This lesson follows
[Sending tool results](https://academy.claude.com/courses/building-with-the-claude-api/sending-tool-results)
from the Claude Academy course and completes the flow that [lesson 24](../lesson-24/README.md)
started: question, tool calls, tool results, answer.

## The flow

`make results` (`src/tool-results-claude.ts`):

1. Send the question with the tool schemas.
2. Claude replies with `tool_use` blocks (`stop_reason: tool_use`); append the whole reply to
   the history.
3. Run every tool call and send the results back in a user message.
4. Send the whole history again, **with the tool schemas**: Claude needs them to read the
   `tool_use` and `tool_result` blocks in the history.
5. Claude answers (`stop_reason: end_turn`).

```
=== 1. Claude asks for tools: "What is the exact time, formatted as HH:MM:SS?" ===
stop_reason: tool_use
tool_use toolu_01MYcG…: get_current_datetime({"date_format":"HH:mm:ss"})

=== 2. The tool results, one per tool_use block, matched by id ===
[{ "type": "tool_result", "tool_use_id": "toolu_01MYcG…", "content": "18:07:11" }]

=== 3. Claude's answer, from the whole history and the tool results ===
stop_reason: end_turn
text: The current time in your time zone (Europe/Sofia) is **18:07:11**.
```

The history ends with four messages: the question, the tool call, the tool results and the answer.

## The tool result block

| Field | Meaning |
| --- | --- |
| `tool_use_id` | The `id` of the `tool_use` block it answers |
| `content` | The tool's output, as a string |
| `is_error` | `true` when the call failed; the content then says why, so Claude can retry or explain |

`runTool` (lesson 23) builds one block per call; `runToolCalls` (`src/tools/run-tool.ts`) runs
every `tool_use` block of a reply in order and `toolResultsMessage` (`src/conversation.ts`) puts
the results in a user message. The API's rules for that message
([Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls#handling-results-from-client-tools)):

- **One `tool_result` for every `tool_use`**, even when a tool fails: a failed call sends its
  error with `is_error: true` instead of being skipped.
- **The tool results come first** in the message content. Text after them is allowed; text before
  them returns a 400.

The course finds the `tool_use` block by its type, not by its position, because Claude does not
always write text first. Lesson 24 showed that Claude Haiku 5.5 rarely does: `runToolCalls`
filters by type.

## Several tool calls in one reply

"What time is it now, and what date is 1000 days after 2026-02-28?" makes Claude ask for both
tools in one reply:

```
tool_use toolu_01C1CD…: get_current_datetime({})
tool_use toolu_01SSnk…: add_duration_to_datetime({"datetime":"2026-02-28 00:00:00","duration":1000,"unit":"days"})
```

Both results go back in one user message, each with the id of its call, and Claude answers both
questions: "It is currently 18:07:15 on 6 December 2026 … 1000 days after 2026-02-28 is
24 November 2028."

## When one round is not enough

The follow-up can ask for more tools instead of answering. This lesson sends results once, so the
demo stops there and says so; running tools until Claude answers is the next lesson:

- gpt-oss asked for the two tools of the question above one at a time: `get_current_datetime`
  first, then `add_duration_to_datetime` in the follow-up.
- "Set a reminder for my doctor's appointment. It's a week from Thursday." Claude asked for the
  date and weekday, worked out Thursday, December 17, 2026, and asked what time the appointment
  is before setting the reminder.

## The same with Ollama

`make results-ollama` (`src/tool-results-ollama.ts`). Ollama has no `tool_result` block: each
result is a message of its own, matched to the call by the tool name.

| | Claude | Ollama |
| --- | --- | --- |
| Tool results | One user message with a `tool_result` block per call | One `{ role: 'tool', tool_name, content }` message per call (`toOllamaToolMessage`) |
| Matched by | `tool_use_id` | `tool_name` |
| Errors | `is_error: true` | No flag: the content starts with `Error:` |
| Several calls | In one reply | gpt-oss asked one at a time in this run |

## Run

```sh
make results          # Claude: tool calls, tool results and the answer (src/tool-results-claude.ts)
make results-ollama   # the same with Ollama Cloud gpt-oss:120b (src/tool-results-ollama.ts)
make results QUESTION="What time is it now, and what date is 1000 days after 2026-02-28?"
make blocks           # lesson 24: the blocks of the first reply only
make test             # tool, schema, conversation and tool result tests
make schemas          # print the tool schemas and count the tokens they add
make tools            # call each tool function with valid and invalid input
make claude           # the lesson 21 eval, unchanged until the tool loop is complete
make ollama
```
