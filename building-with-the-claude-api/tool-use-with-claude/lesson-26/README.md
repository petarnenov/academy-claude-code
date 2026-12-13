# Lesson 26

Multi-turn conversations with tools.

One question can need several tools in sequence: "What day is 103 days from today?" needs the
current date first, then the sum. This lesson follows
[Multi-turn conversations with tools](https://academy.claude.com/courses/building-with-the-claude-api/multi-turn-conversations-with-tools)
from the Claude Academy course: it runs the tool round from [lesson 25](../lesson-25/README.md)
in a loop until Claude answers, and keeps the history across the user's turns, so the reminder
project from [lesson 21](../lesson-21/README.md) finally works end to end.

## The loop

`runConversation` (`src/run-conversation.ts`), the course's `run_conversation`:

```ts
for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
  const reply = await chat(history);
  history.push(assistantMessage(reply));
  if (reply.stop_reason !== 'tool_use') return { messages: history, answer: reply };
  history.push(toolResultsMessage(runToolCalls(reply)));
}
throw new Error(`Claude was still calling tools after ${MAX_TOOL_ROUNDS} rounds`);
```

- **Ask, and while Claude asks for tools, run them and send the results back.** The loop ends on
  the first reply whose `stop_reason` is not `tool_use`.
- **A limit on the rounds** (`MAX_TOOL_ROUNDS = 10`): the course loops `while True`; Anthropic's
  guidance is to limit how many rounds a loop allows, so a model that keeps calling tools cannot
  run forever.
- **It returns a new history** instead of appending to the list it was given, and an observer
  prints each tool call and result as they happen.

"What day is 103 days from today?" with Claude Haiku 5.5:

```
You: What day is 103 days from today?
  → get_current_datetime({"date_format":"dddd YYYY-MM-DD"})
  ← Sunday 2026-12-06
  → add_duration_to_datetime({"datetime":"2026-12-06","duration":103,"unit":"days"})
  ← 2027-03-19 00:00:00
Claude: 103 days from today (Sunday, 6 December 2026) is **Friday, 19 March 2027**.
```

## The helpers, refactored as in the course

| Course | Here |
| --- | --- |
| `chat(messages, ..., tools)` returns the whole message | `Chat`: `(messages) => Promise<Anthropic.Message>`, created in `src/chat-claude.ts` with the tools; the loop takes it as an argument, so the tests give it a scripted fake |
| `add_user_message` accepts a string, blocks or a message | `userMessage` (text or blocks) and `toolResultsMessage` from lessons 24 and 25 |
| `text_from_message` | `textFromMessage` (`src/conversation.ts`): the text blocks joined, without thinking and tool_use blocks |

## A conversation over several turns

`make chat` (`src/chat-claude.ts`) is a terminal chat: each user turn runs the loop, and the
history carries over to the next turn. That is what lesson 25 was missing for the reminder:
Claude asked for the time of the appointment, and only the next turn could answer.

```
You: Set a reminder for my doctor's appointment. It's a week from Thursday.
  → get_current_datetime({"date_format":"dddd YYYY-MM-DD HH:mm"})
  ← Sunday 2026-12-06 18:17
Claude: Today is Sunday, December 6, 2026. I read "a week from Thursday" as Thursday, December 17,
2026. If you meant Thursday, December 10, let me know. What time is the appointment?

You: 9 in the morning
  → set_reminder({"content":"Doctor's appointment","timestamp":"2026-12-17 09:00:00"})
  ← Reminder set for 2026-12-17 09:00:00: Doctor's appointment
Claude: Your reminder is set for Thursday, December 17, 2026 at 9:00 AM for your doctor's appointment.

8 messages in the history. Reminders set: 1
```

"Remind me to stretch in 2 hours." used all three tools in one turn: `get_current_datetime`,
`add_duration_to_datetime` and `set_reminder`.

## The same with Ollama

`make chat-ollama` (`src/chat-ollama.ts`, `src/run-conversation-ollama.ts`): the same loop, which
ends when a reply has no `tool_calls`; each result goes back as a `tool` message. gpt-oss:120b
handled both conversations above with the same tool calls, with one slip that shows why the tools
exist: it called `get_current_datetime` without the weekday, worked the weekday out itself and
answered "**Saturday**, March 19 2027"; 19 March 2027 is a Friday.

## Run

```sh
make chat              # chat with Claude and the tools; an empty line or "exit" ends it
make chat-ollama       # the same with Ollama Cloud gpt-oss:120b
make chat TURNS='"What day is 103 days from today?"'            # scripted turns instead of typing
make chat TURNS='"Set a reminder for my doctor'"'"'s appointment. It'"'"'s a week from Thursday." "9 in the morning"'
make results           # lesson 25: one round of tool calls
make blocks            # lesson 24: the blocks of the first reply
make test              # tool, schema, conversation and loop tests
make schemas           # print the tool schemas and count the tokens they add
make tools             # call each tool function with valid and invalid input
make claude            # the lesson 21 eval, still without tools
make ollama
```

Reminders live in memory (`src/reminders.ts`): the chat prints them when it ends, and they are
gone after that.
