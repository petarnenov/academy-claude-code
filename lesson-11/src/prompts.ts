export type PromptTemplate = (task: string) => string;

export const PROMPT_VERSIONS: Record<string, PromptTemplate> = {
  v1: (task) => `Please solve the following task:

${task}`,
  v2: (task) => `Please solve the following task:

${task}

* Respond only with JavaScript, JSON or a plain regex pattern
* Do not wrap the answer in markdown code fences
* Do not add any comments, commentary or explanation`,
};
