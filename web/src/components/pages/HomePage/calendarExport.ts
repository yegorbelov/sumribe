export type CalendarEvent = {
  id: number;
  title: string;
  assignee?: string;
  date: string;
  time?: string;
};

export function taskTime(task: { deadlineTime?: string; deadline?: string }) {
  const match = task.deadlineTime?.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
    ?? task.deadline?.match(/(?:^|[^\d])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/);
  return match ? String(Number(match[1])).padStart(2, '0') + ':' + match[2] : null;
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function escapeText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function foldLine(line: string) {
  const encoder = new TextEncoder();
  let result = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) { result += '\r\n '; size = 1; }
    result += char;
    size += bytes;
  }
  return result;
}

export function buildCalendar(events: CalendarEvent[], calendarId: string, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sumribe//Meeting Calendar//RU', 'CALSCALE:GREGORIAN'];
  for (const event of events) {
    if (!validDate(event.date)) continue;
    const date = event.date.replace(/-/g, '');
    const time = taskTime({ deadlineTime: event.time });
    lines.push('BEGIN:VEVENT', 'UID:' + calendarId + '-' + event.id + '@sumribe.local', 'DTSTAMP:' + stamp);
    if (time) {
      // Floating local time keeps the explicitly mentioned wall-clock time.
      lines.push('DTSTART:' + date + 'T' + time.replace(':', '') + '00');
    } else {
      const next = new Date(event.date + 'T00:00:00Z');
      next.setUTCDate(next.getUTCDate() + 1);
      lines.push('DTSTART;VALUE=DATE:' + date, 'DTEND;VALUE=DATE:' + next.toISOString().slice(0, 10).replace(/-/g, ''));
    }
    lines.push('SUMMARY:' + escapeText(event.title));
    if (event.assignee) lines.push('DESCRIPTION:' + escapeText('Исполнитель: ' + event.assignee));
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

export async function exportCalendar(content: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([content], 'sumribe-calendar.ics', { type: 'text/calendar' });
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
