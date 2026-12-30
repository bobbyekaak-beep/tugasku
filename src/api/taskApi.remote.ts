import type { Task, TaskInput } from '../types/task';
import { validateTask, type TaskErrors } from '../utils/validation';
import { TaskApiError, type ErrorCode } from './taskApi.errors';

/**
 * Lapisan data mode server (Sprint 2, US-07): fetch ke /api/tasks.
 * Alamat server diatur lewat VITE_API_URL (kosong = alamat yang sama, lewat proxy Vite).
 */
const baseUrl = (): string => `${import.meta.env.VITE_API_URL ?? ''}/api/tasks`;

interface ErrorBody {
  error?: { code?: string; message?: string; fields?: TaskErrors };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  } catch {
    // Server tidak terjangkau: Beranda menampilkan pesan gagal dimuat + Coba lagi (US-07 k7).
    throw new TaskApiError('STORAGE_ERROR', 'Server tidak dapat dihubungi');
  }

  if (res.status === 204) return undefined as T;

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    // Jawaban bukan JSON (misalnya halaman galat dari hosting).
  }

  if (!res.ok) {
    const e = (body as ErrorBody | null)?.error;
    const code: ErrorCode =
      e?.code === 'VALIDATION_ERROR' || e?.code === 'NOT_FOUND'
        ? e.code
        : 'STORAGE_ERROR';
    throw new TaskApiError(
      code,
      e?.message ?? 'Server gagal memproses permintaan',
      e?.fields,
    );
  }
  if (body === null) {
    throw new TaskApiError('STORAGE_ERROR', 'Jawaban server tidak dapat dibaca');
  }
  return body as T;
}

/** GET /api/tasks */
export async function listTasks(): Promise<Task[]> {
  const body = await request<{ tasks?: Task[] }>(baseUrl());
  if (!Array.isArray(body.tasks)) {
    throw new TaskApiError('STORAGE_ERROR', 'Jawaban server tidak dapat dibaca');
  }
  return body.tasks;
}

/** POST /api/tasks */
export async function createTask(input: TaskInput): Promise<Task> {
  // Aturan yang sama dicek lebih dulu agar isian yang jelas salah tidak perlu ke server.
  const fields = validateTask(input);
  if (Object.keys(fields).length > 0) {
    throw new TaskApiError('VALIDATION_ERROR', 'Isian tugas belum benar', fields);
  }
  const payload = { ...input, title: input.title.trim(), notes: input.notes.trim() };
  const body = await request<{ task: Task }>(baseUrl(), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return body.task;
}

/** PATCH /api/tasks/:id */
export async function updateTask(
  id: string,
  changes: Partial<TaskInput & { done: boolean; cancelled: boolean; closedAt: string }>,
): Promise<Task> {
  const body = await request<{ task: Task }>(`${baseUrl()}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
  return body.task;
}

/** DELETE /api/tasks/:id */
export async function deleteTask(id: string): Promise<void> {
  await request<void>(`${baseUrl()}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
