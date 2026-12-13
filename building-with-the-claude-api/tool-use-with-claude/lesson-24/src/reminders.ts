// The app's reminders. Only the set-reminder tool (src/tools/set-reminder.ts) adds to this list.
// The model cannot call it until the tools are wired up in the next lessons, so in the eval every
// reminder request still fails, whatever the model answers.
export interface Reminder {
  at: Date;
  content: string;
}

export const reminders: Reminder[] = [];
