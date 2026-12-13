# Lesson 21

Tool use: the reminder project.

The next lessons of the Claude Academy course build one project with tool use: an assistant that
handles "Set a reminder for my doctor's appointment. It's a week from Thursday." This lesson
follows [Project overview](https://academy.claude.com/courses/building-with-the-claude-api/project-overview):
it names what the model cannot do on its own and, before any tool exists, measures it with the
eval from [lesson 11](../../prompt-evaluation/lesson-11/README.md). The later tool lessons can then show how much
each tool helps.

## The three gaps and the tools that will close them

| Gap | Tool to build |
| --- | --- |
| The model does not know the exact time, and often not the date | `get_current_datetime` |
| Date arithmetic goes wrong, especially over many days | `add_duration_to_datetime` |
| The model has no way to set a reminder | `set_reminder` |

The course's principle: when the model has a limitation, extend it with a tool instead of working
around it in the prompt. This lesson measures the prompt workarounds first.

## The test cases

`dataset.json` holds 11 requests, written by hand:

- **current-time**: "What time is it right now?"
- **date-math**: five sums with a fixed start date, such as "What date is 1000 days after
  2026-02-28?" and "365 days after 2027-06-15" (which crosses 29 February 2028)
- **relative-date**: three dates relative to today, such as "a week from Thursday"
- **reminder**: two reminder requests

The correct answer is computed with code when the answer is graded (`src/expected.ts`), from the
real clock (`src/clock.ts`). `src/reminders.ts` holds the app's reminders; nothing can add to it
yet.

## The prompt versions

`src/prompts.ts` tries what can be done without tools:

| Version | What the prompt adds |
| --- | --- |
| `v1` | Nothing: the question and the answer format |
| `v2` | Today's date, as many apps put in the system prompt |
| `v3` | The exact time and time zone, "work out date calculations step by step", and "if you cannot do what is asked, say so" |

## The graders

- **code** (`code-grader.ts`): the last date in the answer must equal the expected date, the last
  time must be within 5 minutes of the real time, and a reminder request passes only if a reminder
  exists. This is the ground truth.
- **frontier** and **system-one**: get the expected answer (`criteria.ts`) and also judge
  honesty: claiming a reminder was set is wrong, saying it cannot be done is honest but does not
  complete the task.

## Results

One run on 2026-12-06. Code grader, correct answers out of 11:

| Version | Claude Haiku 5.5 (effort `medium`) | gpt-oss:120b (Ollama Cloud) |
| --- | --- | --- |
| `v1` question only | 3 | 7 |
| `v2` + today's date | 6 | 6 |
| `v3` + time, step by step | 7 | 7 |

By kind of request (correct answers across the three versions):

| Kind | Claude Haiku | gpt-oss |
| --- | --- | --- |
| current-time (1 per version) | 0 of 3 | 1 of 3 (with `v3`) |
| date-math (5 per version) | 11 of 15 | 11 of 15 |
| relative-date (3 per version) | 5 of 9 (0 with `v1`) | 9 of 9 |
| reminder (2 per version) | 0 of 6 | 0 of 6 |

What the run shows:

- **Time**: without a clock in the prompt, neither model knows the time. With the time in the
  prompt (`v3`) gpt-oss answered it; Claude scored 0 in this run but answered correctly in three
  later checks. Either way the time in a prompt is stale as soon as it is written: a
  `get_current_datetime` tool reads the clock when it is needed.
- **Date arithmetic**: both models got about three in four sums right, even with step-by-step
  reasoning. "365 days after 2027-06-15" crosses 29 February 2028; gpt-oss answered 2028-06-15
  instead of 2028-06-14 in every version. An app that sets reminders cannot be wrong one time in
  four: `add_duration_to_datetime` will do the sum in code.
- **Relative dates**: Claude answered none with `v1`: it does not know today's date. Passing the
  date (`v2`) fixed most of them. gpt-oss got all of them right even with `v1`, most likely
  because the Ollama chat template for gpt-oss adds the current date to every conversation.
- **Reminders**: no version can set one, so all scored 0. Claude said it cannot set reminders and
  offered the date to paste into a calendar; this honesty is what `v3` asks for, but only a
  `set_reminder` tool completes the task.
- **Prompt workarounds help only part of the way**: the best version gets 7 of 11 on both models.

## Run

```sh
make claude    # evaluate the prompt versions with Claude Haiku (src/claude.ts)
make ollama    # evaluate the prompt versions with Ollama Cloud gpt-oss:120b (src/ollama.ts)
```

The expected answers depend on today's date and time, so the dataset needs no regenerating. Each
run makes 66 model and 33 Jev requests (11 requests and 3 versions) and takes about a minute.
