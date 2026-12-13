// Console output shared by the demos.

export function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

// A JSON.stringify replacer that keeps long strings, such as thinking signatures, to one line.
export function shortenLongStrings(_key: string, value: unknown): unknown {
  const MAX_LENGTH = 80;
  return typeof value === 'string' && value.length > MAX_LENGTH ? `${value.slice(0, MAX_LENGTH)}… (${value.length} characters)` : value;
}

export const printJson = (value: unknown): void => console.log(JSON.stringify(value, shortenLongStrings, 2));
