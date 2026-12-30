import type { MeetingSummary, MeetingTask } from '@/api/summarize';

const STORAGE_KEY = 'sumribe:state:v1';

export type StoredState = {
  text: string;
  result: MeetingSummary | null;
  selectedAssignees: string[] | null;
};

function isTask(value: unknown): value is MeetingTask {
  if (!value || typeof value !== 'object') return false;
  const task = value as MeetingTask;
  return (
    typeof task.title === 'string' &&
    (task.assignee === undefined || typeof task.assignee === 'string') &&
    (task.deadline === undefined || typeof task.deadline === 'string') &&
    (task.deadlineDate === undefined ||
      typeof task.deadlineDate === 'string') &&
    (task.deadlineTime === undefined ||
      typeof task.deadlineTime === 'string')
  );
}

function isSummary(value: unknown): value is MeetingSummary {
  if (!value || typeof value !== 'object') return false;
  const data = value as { summary?: unknown; tasks?: unknown };
  return (
    typeof data.summary === 'string' &&
    Array.isArray(data.tasks) &&
    data.tasks.every(isTask)
  );
}

export function loadStoredState(): StoredState {
  const empty: StoredState = { text: '', result: null, selectedAssignees: null };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<StoredState> | null;
    if (!parsed || typeof parsed !== 'object') return empty;
    return {
      text: typeof parsed.text === 'string' ? parsed.text : '',
      result: isSummary(parsed.result) ? parsed.result : null,
      selectedAssignees: Array.isArray(parsed.selectedAssignees)
        ? parsed.selectedAssignees.filter(
            (key): key is string => typeof key === 'string',
          )
        : null,
    };
  } catch {
    return empty;
  }
}

export function saveStoredState(state: StoredState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function clearStoredState() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
