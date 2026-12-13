export type PromptTemplate = (task: string) => string;

export const PROMPT_VERSIONS: Record<string, PromptTemplate> = {
  v1: (task) => `Please solve the following task:

${task}`,
  v2: (task) => `Please solve the following task:

${task}

* Respond only with JavaScript, JSON or a plain regex pattern
* Do not wrap the answer in markdown code fences
* Do not add any comments, commentary or explanation`,
  v3: (task) => `You are a senior AWS engineer. Solve the task below with production-ready code.

<task>
${task}
</task>

Output rules:
* Respond only with the solution: JavaScript, JSON or a regex, whichever the task asks for
* Do not wrap the answer in markdown code fences
* Do not add any comments, commentary or explanation
* JavaScript: a single function that handles missing or malformed input
* JSON: strict JSON that follows the AWS API or policy grammar and least privilege
* Regex: only the pattern, anchored with ^ and $, without / delimiters or flags`,
};
