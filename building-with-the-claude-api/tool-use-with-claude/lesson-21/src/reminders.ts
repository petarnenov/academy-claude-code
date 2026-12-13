// The app's reminders. Nothing can add to this list yet: the set-reminder tool in the next
// lessons will. Until then, every reminder request fails, whatever the model answers.
export interface Reminder {
  at: Date;
  content: string;
}

export const reminders: Reminder[] = [];
