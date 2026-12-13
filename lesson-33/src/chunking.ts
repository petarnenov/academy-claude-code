const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

function windows<T>(items: readonly T[], size: number, overlap: number): T[][] {
  const chunks: T[][] = [];
  for (let start = 0; start < items.length; start += size - overlap) {
    const end = start + size;
    chunks.push(items.slice(start, end));
    if (end >= items.length) break;
  }
  return chunks;
}

function sections(text: string): string[] {
  return text.split(/(?=^## )/m).map((section) => section.trim()).filter(Boolean);
}

function sentenceChunks(text: string): string[] {
  return sections(text).flatMap((section) => {
    const heading = section.match(/^## .+$/m)?.[0];
    const body = heading ? section.slice(heading.length).trim() : section;
    const sentences = Array.from(segmenter.segment(body), ({ segment }) => segment.trim()).filter(Boolean);
    return windows(sentences, 2, 1)
      .map((group) => [heading, group.join(' ')].filter(Boolean).join('\n'));
  });
}

export const strategies = {
  fixed: (text: string) => windows([...text], 120, 0).map((chunk) => chunk.join('')),
  overlap: (text: string) => windows([...text], 120, 35).map((chunk) => chunk.join('')),
  sections,
  sentences: sentenceChunks,
};

export function chunkHandbook(text: string, strategy: string) {
  if (!Object.hasOwn(strategies, strategy)) {
    throw new Error(`Unknown strategy "${strategy}". Choose ${Object.keys(strategies).join(', ')}.`);
  }
  return strategies[strategy as keyof typeof strategies](text)
    .map((text, index) => ({ id: `${strategy}-${index + 1}`, text }));
}
