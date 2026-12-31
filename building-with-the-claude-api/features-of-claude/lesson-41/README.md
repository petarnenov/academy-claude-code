# Lesson 41 — PDF Support

This lesson follows [PDF support](https://academy.claude.com/courses/building-with-the-claude-api/pdf-support).
It builds on the image message from [lesson 40](../lesson-40/README.md) and asks three questions about
a [two-page PDF report](documents/front-desk-report.pdf) with text, a table and a bar chart.

## Run

Run `npm install` from the repository root. Set `OLLAMA_API_KEY` for Ollama Cloud or
`ANTHROPIC_API_KEY` for Claude in the root `.env`.

```sh
make -C building-with-the-claude-api/features-of-claude/lesson-41 pdf-ollama
make -C building-with-the-claude-api/features-of-claude/lesson-41 pdf
make -C building-with-the-claude-api/features-of-claude/lesson-41 test
```

By default, the first two commands make one request per question. Add `QUESTION="..."` to ask a
single question of your own instead. Use Ollama for live model testing. The `test` command checks
the local PDF conversion and calls no model.

## Check the answers

The report was made for this lesson with sample data, so the correct answers are known:

| Question | Where the answer is | Expected answer |
| --- | --- | --- |
| Summarize the document | Whole document | Packages by courier and visitors by weekday in the third quarter |
| Largest increase from July to September | Table on page 1 | **ParcelGo**, by **40** packages |
| Weekday with the most visitors | Chart on page 2 | **Wednesday**, about **90** |

The chart has axis labels but no value on each bar. Its extracted text is not enough to answer the
last question; the model has to look at the page.

The demo prints elapsed time, the API's reported input and output token counts, and the answer.
Every request sends the whole document again, so its input tokens are counted each time.

## Compare the providers

- **Claude Haiku 5.5** accepts the PDF directly. Compared with lesson 40, the block type changes from
  `image` to `document` and the media type from `image/png` to `application/pdf`. The API turns each
  page into an image and adds its extracted text, so both count as input tokens. Claude also
  accepts a PDF URL or a Files API `file_id`. See
  [PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support) for limits and costs.
- **Ollama Cloud Gemma 4** has no PDF input. `src/pdf-pages.ts` does the conversion locally with
  [PDF.js](https://mozilla.github.io/pdf.js/): it extracts the text of each page and renders the page
  as a PNG. The app sends the text in `content` and the pages in `images`. See
  [Ollama vision](https://docs.ollama.com/capabilities/vision).
