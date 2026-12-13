# Lesson 7

Streaming.

Extends the lesson 6 chat with streaming: instead of waiting for the whole answer, the reply is
printed piece by piece as the model generates it. The full reply is still added to the
conversation history once the stream ends.

- **Claude** (`src/claude.ts`): `client.messages.stream(...)` returns a stream object. The
  `'text'` event delivers each new piece of text, and `await stream.finalMessage()` gives the
  complete message for the history.
- **Ollama** (`src/ollama.ts`): `client.chat({ ..., stream: true })` returns an async iterator.
  Each chunk carries a piece of text in `chunk.message.content`; the lesson joins them into the
  full reply for the history.

The Claude version still has no temperature; see [lesson 6](../lesson-06/README.md) for why.

## AG-UI (`src/ag-ui.ts`)

The same Ollama chat, wrapped in the [AG-UI protocol](https://docs.ag-ui.com) from CopilotKit.
AG-UI is a standard set of events an agent streams to a user interface, so any AG-UI client
(for example a CopilotKit React app) can talk to any AG-UI agent, whatever model runs behind it.

`OllamaAgent` extends `AbstractAgent` from `@ag-ui/client`. Its `run()` turns the Ollama stream
into AG-UI events:

```
RUN_STARTED
TEXT_MESSAGE_START
TEXT_MESSAGE_CONTENT   (one per piece of text, carrying a `delta`)
TEXT_MESSAGE_END
RUN_FINISHED           (or RUN_ERROR if the request fails)
```

The terminal chat no longer talks to Ollama directly: it adds the user message to the agent,
calls `agent.runAgent()` and prints each `TEXT_MESSAGE_CONTENT` delta. The agent builds the
conversation history from these events, so the chat keeps no history of its own.

## Run

```sh
make claude   # Claude Haiku (src/claude.ts)
make ollama   # Ollama Cloud gpt-oss:120b (src/ollama.ts)
make ag-ui    # the Ollama chat over the AG-UI protocol (src/ag-ui.ts)
```
