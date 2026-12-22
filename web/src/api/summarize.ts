import { apiFetch } from './api';

export async function summarize(text: string): Promise<any> {
  const response = await apiFetch('/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) throw new Error('none');
  return response.json();
}
