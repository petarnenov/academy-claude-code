import { addDurationToDatetime } from './tools/add-duration-to-datetime.ts';
import { getCurrentDatetime } from './tools/get-current-datetime.ts';
import { setReminder } from './tools/set-reminder.ts';

// Calls each tool function the way the model will call them in the next lessons, valid and
// invalid, and prints what the model would get back: the result or the error message.
const calls: [string, () => string][] = [
  ['getCurrentDatetime({})', () => getCurrentDatetime()],
  ["getCurrentDatetime({ date_format: 'dddd HH:mm' })", () => getCurrentDatetime({ date_format: 'dddd HH:mm' })],
  ["getCurrentDatetime({ date_format: '' })", () => getCurrentDatetime({ date_format: '' })],
  ["addDurationToDatetime({ datetime: '2027-06-15 00:00:00', duration: 365, unit: 'days' })",
    () => addDurationToDatetime({ datetime: '2027-06-15 00:00:00', duration: 365, unit: 'days' })],
  ["addDurationToDatetime({ datetime: 'next Thursday', duration: 7, unit: 'days' })",
    () => addDurationToDatetime({ datetime: 'next Thursday', duration: 7, unit: 'days' })],
  ["addDurationToDatetime({ datetime: '2026-12-06 09:00', duration: 1.5, unit: 'hours' })",
    () => addDurationToDatetime({ datetime: '2026-12-06 09:00', duration: 1.5, unit: 'hours' })],
  ["setReminder({ content: 'Call my mother', timestamp: <in 3 hours> })", () => {
    const inThreeHours = addDurationToDatetime({ datetime: getCurrentDatetime(), duration: 3, unit: 'hours' });
    return setReminder({ content: 'Call my mother', timestamp: inThreeHours });
  }],
  ["setReminder({ content: 'Call my mother', timestamp: '2020-01-01 09:00' })",
    () => setReminder({ content: 'Call my mother', timestamp: '2020-01-01 09:00' })],
];

for (const [call, run] of calls) {
  console.log(call);
  try {
    console.log(`  -> ${run()}`);
  } catch (error) {
    console.log(`  -> ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`);
  }
}
