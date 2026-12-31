import type { Prompt } from '@modelcontextprotocol/client';

export type PromptCommand = { name: string; args: Record<string, string> };

// The last argument takes the rest of the line, so it can contain spaces.
export function parsePromptCommand(line: string, prompts: Prompt[]): PromptCommand {
  const [command, ...words] = line.trim().split(/\s+/);
  const prompt = prompts.find(({ name }) => command === `/${name}`);
  if (!prompt) throw new Error(`Unknown command ${command}. Available: ${prompts.map(usage).join(', ')}`);

  const names = (prompt.arguments ?? []).map(({ name }) => name);
  const values = names.map((_, index) => (index === names.length - 1 ? words.slice(index).join(' ') : words[index]));
  if (values.some((value) => !value)) throw new Error(`Missing argument. Usage: ${usage(prompt)}`);
  return { name: prompt.name, args: Object.fromEntries(names.map((name, index) => [name, values[index]])) };
}

export function usage({ name, arguments: args = [] }: Prompt): string {
  return [`/${name}`, ...args.map((arg) => `<${arg.name}>`)].join(' ');
}
