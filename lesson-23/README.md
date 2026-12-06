# Lesson 23

Tool schemas.

A tool schema tells the model what a tool does, when to use it and what arguments to send. This
lesson follows [Tool schemas](https://academy.claude.com/courses/building-with-the-claude-api/tool-schemas)
from the Claude Academy course and writes the schemas for the three tool functions from
[lesson 22](../lesson-22/README.md), following Anthropic's current rules for tool definitions.
The model does not call the tools in the eval yet: sending them with each request and the request
loop come in the next lessons.

## Anthropic's rules for tool definitions

- [Define tools: best practices for tool definitions](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools#best-practices-for-tool-definitions)
- [Providing tool use examples (`input_examples`)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools#providing-tool-use-examples)
- [Strict tool use (`strict: true`)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use)
- [Tool definition properties](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference#tool-definition-properties)
- [Handling errors with `is_error`](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls#handling-errors-with-is_error)
- [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) (Anthropic engineering blog)

How this lesson applies them:

| Part | Rule | Here |
| --- | --- | --- |
| **name** | Must match `^[a-zA-Z0-9_-]{1,128}$`; prefix by service when tools come from several services | `get_current_datetime`, `add_duration_to_datetime`, `set_reminder`. One service, so no prefix |
| **description** | "By far the most important factor in tool performance": at least 3-4 sentences on what the tool does, when to use it and when not, its limits and what it returns | Each says when to use it and when not, what it cannot do and what it returns (see below) |
| **input_schema** | JSON Schema, every parameter described and unambiguously named, `enum` for fixed values | snake_case arguments (`date_format`), a description and format for each one, `integer` for the duration, `enum` for the unit |
| **strict** | `strict: true` guarantees the input matches the schema; close every object with `additionalProperties: false` | All three tools are strict; the input objects are closed |
| **input_examples** | Valid example inputs for format-sensitive arguments; about 100-200 tokens each | One or two per tool, mainly for the `YYYY-MM-DD HH:mm:ss` format |
| **output** | There is no output schema: describe what the tool returns in the description. Return a `tool_result`, with `is_error` and an instructive message when the call fails | Each description ends with what it returns. `runTool` returns errors with `is_error` |

### Descriptions

The descriptions answer the questions the rules ask, for example `add_duration_to_datetime`:

- **What**: "Adds a duration to a date and time and returns the result."
- **When**: "Use it for any date or time arithmetic ... instead of calculating yourself."
- **When not, and what it cannot do**: "It does not know the current date: ... call
  get_current_datetime first. It does not find weekdays either."
- **Caveats**: whole numbers only (90 minutes, not 1.5 hours); month ends stay at the month end.
- **Returns**: "the resulting date and time in the format YYYY-MM-DD HH:mm:ss."

Writing these exposed a gap: to answer "a week from Thursday" the model needs today's weekday, and
none of the tools returned it. `get_current_datetime` now accepts the token `dddd` (the weekday
name), and its description says when to use it. Asked to "set a reminder for my doctor's
appointment, a week from Thursday at 9am", Claude Haiku first called
`get_current_datetime` with `date_format: "dddd YYYY-MM-DD HH:mm:ss"`.

## Zod as the single source of truth

The course writes the schema by hand next to the function (or asks Claude to write it) and types
it with `ToolParam`. Here each tool file has one Zod schema of the input
(`GetCurrentDatetimeInput`, `AddDurationToDatetimeInput`, `SetReminderInput`) that:

- **types the function**: `z.input<typeof AddDurationToDatetimeInput>` replaced the hand-written
  interfaces from lesson 22, so the function and the schema cannot drift apart;
- **becomes the JSON Schema** the model sees: `toToolSchema` (`src/tools/tool-schema.ts`) runs
  `z.toJSONSchema` and returns an `Anthropic.Tool`, the TypeScript counterpart of `ToolParam`;
- **validates the model's input** in `runTool` before the function runs.

`toToolSchema` also:

- uses `io: 'input'`, so `date_format`, which has a default, is optional;
- passes the schema through the SDK's `transformJSONSchema`, which fits it to what strict tool
  use supports and moves unsupported keywords into the description (the default of
  `date_format` becomes `{default: "YYYY-MM-DD HH:mm:ss"}`);
- drops the safe-integer bounds Zod adds to every integer;
- joins each description into one paragraph.

The course's naming pattern is kept: `getCurrentDatetime` and `getCurrentDatetimeSchema` live in
the same file. `src/tools/index.ts` collects the schemas in `TOOL_SCHEMAS`, the value for the
`tools` parameter of a request.

## Running a tool call

`runTool` (`src/tools/run-tool.ts`) turns one `tool_use` block from the model into the
`tool_result` to send back:

- validates the input with the tool's Zod schema. Strict tool use guarantees the shape with
  Claude, but not with other providers such as Ollama;
- returns the tool's output as `content`;
- returns input the model can fix (a `ToolInputError`, a Zod error or an unknown tool name) with
  `is_error: true` and a message that says what to change, so the model can retry;
- throws any other error: that is a bug in the tool, not something the model can fix.

## What the tools cost

`make schemas` asks the API to count the tokens of "What time is it?" with and without the tools,
which also checks that the API accepts the schemas:

| Request | Input tokens (`claude-haiku-5-5`) |
| --- | --- |
| Without tools | 13 |
| With the three tools | 1946 (+1933) |

Before the rules were applied the tools added 1135 tokens; the longer descriptions and the input
examples add about 800 more. The tool use system prompt the API adds is part of both. These tokens
are paid on every request that sends tools, so send only the tools a request may need.

## Tests

- `src/tools/tool-schemas.test.ts`: names are unique snake_case, every description has at least
  three sentences, every argument is described, only arguments without a default are required,
  every tool is strict with closed input objects, the examples match the input schemas, and the
  input schemas fill in defaults and reject input of the wrong shape or with extra fields.
- `src/tools/run-tool.test.ts`: a successful call, an input the tool rejects, input of the wrong
  shape and an unknown tool.
- `src/tools/tools.test.ts`: the tool function tests from lesson 22, plus the weekday token.

## Run

```sh
make schemas   # print the tool schemas and count the tokens they add (src/schemas-demo.ts)
make tools     # call each tool function with valid and invalid input (src/tools-demo.ts)
make test      # run the tool and schema tests
make claude    # the lesson 21 eval with Claude Haiku, unchanged: the tools are not sent yet
make ollama    # the same eval with Ollama Cloud gpt-oss:120b
```
