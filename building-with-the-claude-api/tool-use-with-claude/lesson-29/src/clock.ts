// The real date and time, read by the prompt versions that pass it on and by the graders that
// check the answers. The model never reads the clock itself: that is what the tools will add.
const pad = (value: number): string => String(value).padStart(2, '0');

export const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const formatDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const formatTime = (date: Date): string => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const formatWeekday = (date: Date): string => date.toLocaleDateString('en-US', { weekday: 'long' });

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function nextWeekday(from: Date, weekday: number): Date {
  const daysAhead = ((weekday - from.getDay() + 6) % 7) + 1; // 1-7: strictly after today
  return addDays(from, daysAhead);
}
