import type {
  JournalEntry,
  JournalEntryInput,
  JournalFilters,
  WorkType,
} from '@/types';

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message =
      typeof body.message === 'string'
        ? body.message
        : Array.isArray(body.message)
          ? body.message.join(', ')
          : `Ошибка ${res.status}`;
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getWorkTypes: () => request<WorkType[]>('/work-types'),

  getEntries: (filters: JournalFilters) => {
    const params = new URLSearchParams();
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    params.set('sort', filters.sort);
    const q = params.toString();
    return request<JournalEntry[]>(`/journal-entries?${q}`);
  },

  createEntry: (data: JournalEntryInput) =>
    request<JournalEntry>('/journal-entries', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEntry: (id: number, data: Partial<JournalEntryInput>) =>
    request<JournalEntry>(`/journal-entries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteEntry: (id: number) =>
    request<{ ok: boolean }>(`/journal-entries/${id}`, { method: 'DELETE' }),
};
