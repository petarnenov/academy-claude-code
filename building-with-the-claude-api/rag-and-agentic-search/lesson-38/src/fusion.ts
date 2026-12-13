type Hit = { id: string; text: string };

export function fuseRanks(rankings: ReadonlyArray<ReadonlyArray<Hit>>) {
  const offset = 1; // Makes rank differences visible in this small example.
  const combined = new Map<string, Hit & { score: number }>();
  for (const ranking of rankings) {
    for (const [index, hit] of ranking.entries()) {
      const contribution = 1 / (offset + index + 1);
      const previous = combined.get(hit.id);
      if (previous) previous.score += contribution;
      else combined.set(hit.id, { id: hit.id, text: hit.text, score: contribution });
    }
  }
  return [...combined.values()].sort((a, b) => b.score - a.score);
}
