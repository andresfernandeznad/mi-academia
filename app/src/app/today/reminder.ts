import { addDays } from '../review/leitner';
import { weekDays } from '../study-days/study-days';

const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

/**
 * A recurring event (RFC 5545) for the calendar of the phone: it reminds without server, cost or
 * notification permission. Without time zone, so 20:30 is 20:30 wherever the learner is.
 */
export function reminderCalendar(options: { days: number; time: string; today: string; now: string; url: string }): string {
  const { days, time, today, now, url } = options;
  const studyDays = BYDAY.slice(0, days);
  const position = weekDays(today).indexOf(today);
  // The first occurrence has to be one of the days of the rule.
  const start = position < days ? today : addDays(today, 7 - position);
  const stamp = now.replace(/[-:]|\.\d+/g, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mi Academia//Recordatorio//ES',
    'BEGIN:VEVENT',
    `UID:repaso-${stamp}@mi-academia`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start.replaceAll('-', '')}T${time.replace(':', '')}00`,
    'DURATION:PT15M',
    `RRULE:FREQ=WEEKLY;BYDAY=${studyDays.join(',')}`,
    'SUMMARY:Repaso de Mi Academia',
    `DESCRIPTION:${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Repaso de Mi Academia',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
