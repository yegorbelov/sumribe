import { apiFetch } from './api';

export async function fetchHealth(): Promise<any> {
  const response = await apiFetch('/health');
  if (!response.ok) throw new Error('Failed to fetch');
  return response.json();
}
