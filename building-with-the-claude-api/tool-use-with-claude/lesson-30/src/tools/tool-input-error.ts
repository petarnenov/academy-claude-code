// Thrown when a tool gets an argument it cannot use. Once the tools are wired up, the message goes
// back to the model as the tool result, so it says what was wrong and what a valid value looks like:
// the model reads it and can call the tool again with a corrected argument.
export class ToolInputError extends Error {
  override name = 'ToolInputError';
}
