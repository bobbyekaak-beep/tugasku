import type { Task, TaskInput } from '../types/task';
import { TaskApiError } from './taskApi.local';

const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api/tasks';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...init });
  } catch {
    throw new TaskApiError('STORAGE_ERROR', 'Server tidak dapat dihubungi');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = body?.error;
    throw new TaskApiError(e?.code ?? 'STORAGE_ERROR', e?.message ?? 'Terjadi kesalahan', e?.fields);
  }
  return body as T;
}

export const listTasks = async (): Promise<Task[]> =>
  (await request<{ tasks: Task[] }>(BASE)).tasks;

export const createTask = async (input: TaskInput): Promise<Task> =>
  (await request<{ task: Task }>(BASE, { method: 'POST', body: JSON.stringify(input) })).task;

export const updateTask = async (
  id: string,
  changes: Partial<TaskInput & { done: boolean }>,
): Promise<Task> =>
  (await request<{ task: Task }>(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })).task;