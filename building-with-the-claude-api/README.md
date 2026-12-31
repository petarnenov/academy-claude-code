# Building with the Claude API

TypeScript lessons grouped by topic in the order of the
[Claude Academy course](https://academy.claude.com/courses/building-with-the-claude-api).
See the [repository README](../README.md#requirements) for setup.

## Accessing Claude with the API

| Lesson | Focus |
| --- | --- |
| [lesson-03](accessing-claude-with-the-api/lesson-03/README.md) | First message: one request, 500-token limit |
| [lesson-04](accessing-claude-with-the-api/lesson-04/README.md) | Terminal chat that keeps the conversation history |
| [lesson-05](accessing-claude-with-the-api/lesson-05/README.md) | System prompt that sets the role and answer style |
| [lesson-06](accessing-claude-with-the-api/lesson-06/README.md) | Temperature: how focused or varied the answers are |
| [lesson-07](accessing-claude-with-the-api/lesson-07/README.md) | Streaming: print the reply as it is generated, plus the AG-UI protocol |
| [lesson-08](accessing-claude-with-the-api/lesson-08/README.md) | Structured output: answers as JSON validated against a schema |

## Prompt evaluation

| Lesson | Focus |
| --- | --- |
| [lesson-11](prompt-evaluation/lesson-11/README.md) | Prompt evaluation: score prompt versions on a dataset with code, frontier model and System One (Jev) graders behind model adapters |

## Prompt engineering techniques

| Lesson | Focus |
| --- | --- |
| [lesson-17](prompt-engineering-techniques/lesson-17/README.md) | Prompt engineering: clear and direct, specific, XML tags and examples, each measured with the lesson 11 eval |
| [lesson-18](prompt-engineering-techniques/lesson-18/README.md) | Structured prompts with XML tags: a sales report from three data sources, with and without tags |
| [lesson-19](prompt-engineering-techniques/lesson-19/README.md) | Providing examples: zero-shot, one-shot and multi-shot prompts teach a labeling rule the prompt never states |

## Tool use with Claude

| Lesson | Focus |
| --- | --- |
| [lesson-21](tool-use-with-claude/lesson-21/README.md) | Tool use, the reminder project: measures what the model cannot do without tools (time, date arithmetic, reminders) |
| [lesson-22](tool-use-with-claude/lesson-22/README.md) | Tool functions: the reminder project's three tools, with input validation and error messages the model can act on |
| [lesson-23](tool-use-with-claude/lesson-23/README.md) | Tool schemas following Anthropic's rules for tool definitions: descriptions, strict input schemas generated from Zod, input examples and `is_error` results |
| [lesson-24](tool-use-with-claude/lesson-24/README.md) | Handling message blocks: send the tools, read the text, thinking and tool_use blocks of the reply, keep them all in the history, and the same with Ollama |
| [lesson-25](tool-use-with-claude/lesson-25/README.md) | Sending tool results: run the tool calls, send the results back matched by id, and get the answer; several calls in one reply, and the same with Ollama |
| [lesson-26](tool-use-with-claude/lesson-26/README.md) | Multi-turn conversations with tools: a loop that runs tools until the model answers, and a terminal chat that sets reminders end to end |
| [lesson-29](tool-use-with-claude/lesson-29/README.md) | Fine-grained tool calling: stream tool input with `eager_input_streaming`, and handle invalid JSON before a tool runs |
| [lesson-30](tool-use-with-claude/lesson-30/README.md) | The text edit tool: inspect and edit local text files with Claude and Ollama |
| [lesson-31](tool-use-with-claude/lesson-31/README.md) | The web search tool: search the live web and cite sources with Claude and Ollama |

## RAG and Agentic Search

| Lesson | Focus |
| --- | --- |
| [lesson-32](rag-and-agentic-search/lesson-32/README.md) | Introducing RAG: retrieve relevant handbook excerpts and answer with Claude or Ollama |
| [lesson-33](rag-and-agentic-search/lesson-33/README.md) | Text chunking strategies: compare character windows, Markdown sections, and sentence groups |
| [lesson-34](rag-and-agentic-search/lesson-34/README.md) | Text embeddings: rank handbook chunks by meaning using local Ollama embeddings |
| [lesson-35](rag-and-agentic-search/lesson-35/README.md) | The full RAG flow: build a reusable vector index, retrieve excerpts, and generate answers |
| [lesson-36](rag-and-agentic-search/lesson-36/README.md) | Implementing the RAG flow: store vectors and source text in SQLite and retrieve the closest chunks |
| [lesson-37](rag-and-agentic-search/lesson-37/README.md) | BM25 lexical search: rank handbook chunks by matching terms using SQLite FTS5 |
| [lesson-38](rag-and-agentic-search/lesson-38/README.md) | Multi-index RAG: combine BM25 and vector search with reciprocal rank fusion |

## Features of Claude

| Lesson | Focus |
| --- | --- |
| [lesson-39](features-of-claude/lesson-39/README.md) | Extended thinking: compare effort levels and distinguish thinking metadata from the final answer |
| [lesson-40](features-of-claude/lesson-40/README.md) | Image support: send an image with a question and compare a simple prompt with a step-by-step one |
| [lesson-41](features-of-claude/lesson-41/README.md) | PDF support: ask about text, a table and a chart in a PDF document |
| [lesson-45](features-of-claude/lesson-45/README.md) | Prompt caching: reuse the tools and system prompt across requests and see what a change invalidates |

## Model Context Protocol

| Lesson | Focus |
| --- | --- |
| [lesson-56](model-context-protocol/lesson-56/README.md) | Prompts in the client: list an MCP server's prompts, fill in their arguments and send the messages to the model |

Lesson numbers follow the course. Lessons 9 and 10 (a quiz and the evaluation theory) have no
code, and lesson 11 covers the whole evaluation section (course lessons 11 to 16). Lesson 26 also
covers lessons 27 and 28 (implementing multiple turns, using multiple tools).
