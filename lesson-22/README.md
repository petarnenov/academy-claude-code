# Lesson 22

Tool functions.

A tool function is a plain function that your app runs when the model asks for it. This lesson
follows [Tool functions](https://academy.claude.com/courses/building-with-the-claude-api/tool-functions)
from the Claude Academy course and writes the functions for the reminder project from
[lesson 21](../lesson-21/README.md). The model cannot call them yet: the schemas that describe
them come in the next lesson, and the request loop after that.

## The tools

`src/tools/`, one function per gap measured in lesson 21:

| Function | Gap it closes | Example |
| --- | --- | --- |
| `getCurrentDatetime({ dateFormat? })` | The model does not know the exact time | `{ dateFormat: 'HH:mm' }` → `17:24` |
| `addDurationToDatetime({ datetime, duration, unit })` | Date sums go wrong about one time in four | `2027-06-15` + 365 days → `2028-06-14 00:00:00` |
| `setReminder({ content, timestamp })` | The model has no way to set a reminder | Adds to `src/reminders.ts` |

The course writes only `get_current_datetime` in this lesson and the other two later. Here all
three are written together, so the next lessons can focus on schemas and the request loop.

## The course's best practices

- **Descriptive names** for functions and arguments: `addDurationToDatetime`, `duration`,
  `unit`. Each function takes one object, the shape the model's tool input will have.
- **Validate inputs**: empty strings, malformed or impossible dates (`2027-02-30`), fractional
  durations, unknown units and reminders in the past are rejected.
- **Meaningful error messages**: the model will read them as the tool result and can call the
  tool again with a corrected argument, so each one says what a valid value looks like:

  ```
  duration must be a whole number, got 1.5; use a smaller unit, such as 90 minutes instead of 1.5 hours
  timestamp must be in the future; it is now 2026-12-06 17:24:18
  ```

  Invalid input throws `ToolInputError` (`src/tools/tool-input-error.ts`), so the request loop
  can tell a bad argument, which the model can fix, from a bug in the tool.

## Differences from the course

- **Date format**: the course passes a Python `strftime` format such as `%Y-%m-%d %H:%M:%S`.
  JavaScript has no `strftime`, so `dateFormat` takes the tokens `YYYY MM DD HH mm ss`. All
  tools read and write `YYYY-MM-DD HH:mm:ss` in local time, so the result of one tool can go
  straight into another.
- **Months and years**: `addDurationToDatetime` keeps a month-end date at the end of a shorter
  month (31 January + 1 month = 28 February), like Python's `dateutil.relativedelta`.
- **Testable clock**: `getCurrentDatetime` and `setReminder` take the current time as an
  optional second argument, so the tests do not depend on the real clock.

## Tests

`src/tools/tools.test.ts` (`node:test`) covers the date sums from the lesson 21 dataset where
the models failed, such as 365 days across 29 February 2028, plus month ends, negative durations
and every validation error.

## Run

```sh
make tools     # call each tool with valid and invalid input and print what the model would get (src/tools-demo.ts)
make test      # run the tool tests
make claude    # the lesson 21 eval with Claude Haiku, unchanged: the model cannot call the tools yet
make ollama    # the same eval with Ollama Cloud gpt-oss:120b
```
