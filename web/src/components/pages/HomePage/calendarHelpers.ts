import type { MeetingTask } from '@/api/summarize';

export type { MeetingTask };

export type Entry = { id: number; task: MeetingTask };
export type Slot = { day: string | null; time: string | null };
export type Drop = Slot & {
  target?: number;
  after: boolean;
  direction?: -1 | 1;
};

export const COLORS = [
  '#f3df98',
  '#98cdf3',
  '#f398e1',
  '#75eed0',
  '#ffb8a5',
  '#c6b5f5',
  '#a8df9b',
  '#f5bc79',
  '#a6d9e8',
  '#eeb1bc',
  '#d2d99a',
  '#b8c5f2',
  '#e5b7f0',
  '#88d5b8',
  '#f1caad',
  '#b3d2c8',
];

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(
    Number(value.slice(0, 4)),
    Number(value.slice(5, 7)) - 1,
    Number(value.slice(8, 10)),
  );
  return dateKey(date) === value ? date : null;
}

export function taskDate(task: MeetingTask) {
  return parseDate(task.deadlineDate) ?? parseDate(task.deadline);
}

export function taskTime(task: { deadlineTime?: string; deadline?: string }) {
  const match =
    task.deadlineTime?.match(/^([01]\d|2[0-3]):([0-5]\d)$/) ??
    task.deadline?.match(/(?:^|[^\d])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/);
  return match
    ? String(Number(match[1])).padStart(2, '0') + ':' + match[2]
    : null;
}

export const weekday = new Intl.DateTimeFormat('ru', { weekday: 'long' });
export const shortDate = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function slotOf(task: MeetingTask): Slot {
  const date = taskDate(task);
  return {
    day: date ? dateKey(date) : null,
    time: date ? taskTime(task) : null,
  };
}

export function sameSlot(a: Slot, b: Slot) {
  return a.day === b.day && a.time === b.time;
}

export function withSlot(task: MeetingTask, slot: Slot): MeetingTask {
  const date = parseDate(slot.day ?? undefined);
  return {
    ...task,
    deadlineDate: date ? slot.day! : undefined,
    deadlineTime: date ? (slot.time ?? undefined) : undefined,
    deadline: date ? shortDate.format(date) : undefined,
  };
}
