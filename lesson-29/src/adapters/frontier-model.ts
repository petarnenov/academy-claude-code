import type { ModelGrade } from '../schema.ts';

// A frontier model that writes text: it answers the prompt under test and grades the answers.
export interface FrontierModel {
  instance: string; // the concrete model and settings, shown in the terminal
  complete(prompt: string): Promise<string>;
  grade(graderPrompt: string): Promise<ModelGrade>;
}
