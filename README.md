# Academy Claude Code

Lessons from the Claude Code Academy course. Each lesson lives in its own folder.

| Folder | Lesson |
| --- | --- |
| [lesson-03](lesson-03) | Lesson 3 |
| [lesson-04](lesson-04) | Lesson 4 |

## Requirements

- Node.js 24+ (runs `.ts` files natively)
- `.env` in the repo root with `ANTHROPIC_API_KEY` and `OLLAMA_API_KEY` (Ollama Cloud)

## Usage

```sh
npm install
cd lesson-03 && make claude        # run a lesson with Claude
cd lesson-03 && make ollama        # run a lesson with Ollama Cloud
npm run typecheck          # typecheck all lessons
```

## Adding a lesson

Copy `lesson-03` to `lesson-NN`, rename the package in its `package.json` and add it to the table above.

## License

[MIT](LICENSE)
