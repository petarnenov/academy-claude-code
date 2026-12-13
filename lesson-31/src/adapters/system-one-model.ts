// A "System One" decision model: no text, only probabilities for typed questions.
// Compared with the frontier graders on quality, cost and speed in the lesson 11 README:
// "Frontier vs System One: quality, cost and speed".
export interface SystemOneModel {
  instance: string; // the concrete model, shown in the terminal
  // Returns the probability-weighted level, from 0 (the first level) to levels.length - 1.
  score(state: Record<string, string>, question: string, levels: string[]): Promise<number>;
}
