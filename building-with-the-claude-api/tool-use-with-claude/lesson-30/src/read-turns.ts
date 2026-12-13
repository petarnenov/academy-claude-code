import { createInterface } from 'node:readline/promises';

const EXIT_COMMANDS = new Set(['', 'exit', 'quit']);

// The user's turns: the scripted ones given on the command line, printed as they are sent, or,
// without any, read from the terminal until an empty line or "exit".
export async function* readTurns(scripted: string[]): AsyncGenerator<string> {
  if (scripted.length > 0) {
    for (const turn of scripted) {
      console.log(`You: ${turn}`);
      yield turn;
    }
    return;
  }
  // Reading lines with the async iterator, not question(), keeps the lines that arrive while the
  // model is answering, such as piped input.
  const terminal = createInterface({ input: process.stdin, output: process.stdout, prompt: 'You: ' });
  // Piped input ends before the model has answered, which closes the interface early; the lines
  // already read still arrive, but prompting again would throw.
  let inputEnded = false;
  terminal.once('close', () => {
    inputEnded = true;
  });
  try {
    terminal.prompt();
    for await (const line of terminal) {
      const turn = line.trim();
      if (EXIT_COMMANDS.has(turn.toLowerCase())) return;
      yield turn;
      if (!inputEnded) terminal.prompt();
    }
  } finally {
    terminal.close();
  }
}
