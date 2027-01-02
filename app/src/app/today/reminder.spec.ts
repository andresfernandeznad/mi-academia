import { reminderCalendar } from './reminder';

describe('reminderCalendar', () => {
  const calendar = (days: number, today = '2027-01-02') =>
    reminderCalendar({ days, time: '20:30', today, now: '2027-01-02T10:00:00.000Z', url: 'https://example.org/repaso' });

  it('repeats on as many weekdays as the goal, from the first one', () => {
    // 2 January 2027 is a Saturday.
    const ics = calendar(5);
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR\r\n');
    expect(ics).toContain('DTSTART:20270104T203000\r\n');
    expect(calendar(7)).toContain('DTSTART:20270102T203000\r\n');
  });

  it('links to the review and rings', () => {
    const ics = calendar(5);
    expect(ics).toContain('URL:https://example.org/repaso\r\n');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    // RFC 5545: lines of at most 75 octets.
    expect(ics.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
  });
});
