import { apiFetch } from './api';

export const MIN_TEXT_LENGTH = 40;
export const MAX_TEXT_LENGTH = 24000;

export type MeetingTask = {
  title: string;
  assignee?: string;
  deadline?: string;
  deadlineDate?: string;
  deadlineTime?: string;
};

export type MeetingSummary = {
  summary: string;
  tasks: MeetingTask[];
  noTasks?: boolean;
};

async function readErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as { message?: unknown };
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
  } catch {
    // тело ошибки может быть не JSON
  }
  return 'Не удалось обработать встречу. Попробуйте ещё раз.';
}

export async function summarize(text: string): Promise<MeetingSummary> {
  let response: Response;
  try {
    response = await apiFetch('/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new Error('Не удалось связаться с сервером. Проверьте подключение.');
  }
  if (!response.ok) throw new Error(await readErrorMessage(response));
  return response.json();
}
