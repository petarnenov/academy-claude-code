import type Anthropic from '@anthropic-ai/sdk';
import type { Tool } from 'ollama';

// Ollama takes the same three parts in the OpenAI function-calling shape: the name and description
// move under `function`, and input_schema becomes `parameters`. Ollama has no strict mode and no
// input examples, so those are left out.
export const toOllamaTool = ({ name, description, input_schema }: Anthropic.Tool): Tool => ({
  type: 'function',
  function: {
    name,
    description,
    // Ollama's type only lists the common JSON Schema keywords; the schema itself is the same.
    parameters: input_schema as NonNullable<Tool['function']['parameters']>,
  },
});
