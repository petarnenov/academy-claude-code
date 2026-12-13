# Lesson 30 — The text edit tool

This lesson follows [The text edit tool](https://academy.claude.com/courses/building-with-the-claude-api/the-text-edit-tool)
and reuses the conversation loop from [lesson 29](../lesson-29/README.md).

## Run the demo

Run `npm install` in the repository root. Set `OLLAMA_API_KEY` in the root `.env`
for Ollama, or `ANTHROPIC_API_KEY` to run the Claude demo. Run these commands from this lesson directory.

```sh
make text-edit-ollama   # Live test with Ollama Cloud
make text-edit          # Run the Claude version
make text-edit-ollama QUESTION="Create /workspace/todo.md with two tasks, then show me the file."
make test
```

The default prompt asks Claude to read `notes.md`, move the launch from Friday to Monday,
insert a heading, and read the file again to verify the changes. The demo prints each tool
call and result. Every run starts with a fresh copy of the sample file in a temporary directory.
The demo prints its location so you can inspect the resulting files after it exits. In tool calls,
`/workspace` refers to that directory. The demo supports files directly inside it.

## How it works

Both demos use the same sample file, prompt, validation and file operations. The Ollama version
in `src/text-edit-ollama.ts` registers the four commands as function tools using the same Zod
schemas and sends the results back as Ollama tool messages. Use the Ollama version for live testing.

The request in `src/text-edit-claude.ts` registers Anthropic's predefined tool.

```ts
{
  type: 'text_editor_20250728',
  name: 'str_replace_based_edit_tool',
  max_characters: 10000,
}
```

Anthropic defines the input schema. Claude returns a `tool_use` block with a command and path.
The local handler in `src/tools/text-editor.ts` validates the arguments and performs the file
operation. The conversation loop sends a matching `tool_result` back to Claude and repeats
until Claude answers. See the [Claude Platform documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/text-editor-tool).

| Command | Behavior in this demo |
| --- | --- |
| `view` | Lists the workspace or shows numbered file lines. Optional `view_range` uses inclusive, 1-based line numbers. Use `-1` for the end of the file. |
| `str_replace` | Replaces one exact occurrence of `old_str` with `new_str`. Include surrounding text when the target appears more than once. |
| `create` | Writes `file_text` to a new file. An existing file returns an error. |
| `insert` | Inserts `insert_text` after `insert_line`. Use line `0` to prepend. |

For a missing file, an invalid range, or an ambiguous replacement, the handler returns
`is_error: true` so Claude can inspect the workspace and adjust its next call.
