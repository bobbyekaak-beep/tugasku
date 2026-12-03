import type { Task, TaskInput } from '../types/task';
import { toDateString } from '../utils/deadline';
import { validateTask, type TaskErrors } from '../utils/validation';

/**
 * Lapisan data TugasKu. Ada dua mode dengan fungsi dan bentuk data yang sama (kontrak 8c):
 * - Bawaan (Sprint 1): localStorage. Dipakai tes lama dan saat VITE_USE_SERVER tidak diisi.
 * - Server (Sprint 2, US-07): fetch ke /api/tasks bila VITE_USE_SERVER=true.
 *   Alamat server diatur lewat VITE_API_URL (kosong = alamat yang sama, lewat proxy).
 */
export const STORAGE_KEY = 'tugasku.tasks.v1';

type ErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND' | 'STORAGE_ERROR';

export class TaskApiError extends Error {
  code: ErrorCode;
  fields?: TaskErrors;

  constructor(code: ErrorCode, message: string, fields?: TaskErrors) {
    super(message);
    this.code = code;
    this.fields = fields;
  }
}

// Dibaca saat dipanggil (bukan saat berkas dimuat) agar mudah diuji.
const useServer = (): boolean => import.meta.env.VITE_USE_SERVER === 'true';
const serverUrl = (): string => `${import.meta.env.VITE_API_URL ?? ''}/api/tasks`;

function dayFromNow(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateString(date);
}

/** Tanggal contoh dibuat relatif terhadap hari pertama aplikasi dibuka. */
function createSampleTasks(): Task[] {
  const base = { notes: '' };
  return [
    {
      ...base,
      id: '1',
      title: 'Basis Data Lanjut',
      course: 'Basis Data Lanjut',
      type: 'kelompok',
      dueDate: dayFromNow(1),
      done: false,
    },
    {
      ...base,
      id: '2',
      title: 'Finance Technology',
      course: 'Finance Technology',
      type: 'individu',
      dueDate: dayFromNow(3),
      done: false,
    },
    {
      ...base,
      id: '3',
      title: 'Bahasa Indonesia',
      course: 'Bahasa Indonesia',
      type: 'individu',
      dueDate: dayFromNow(6),
      done: false,
    },
    {
      ...base,
      id: '4',
      title: 'Agama',
      course: 'Agama',
      type: 'individu',
      dueDate: dayFromNow(12),
      done: false,
    },
    {
      ...base,
      id: '5',
      title: 'Front End',
      course: 'Front End',
      type: 'kelompok',
      dueDate: dayFromNow(-1),
      done: true,
    },
  ];
}

/** crypto.randomUUID hanya ada di HTTPS atau localhost, jadi diberi cadangan untuk uji lewat jaringan lokal. */
function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Mengembalikan null bila belum ada data atau isinya rusak. */
function readSaved(): Task[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? (data as Task[]) : null;
  } catch {
    return null;
  }
}

function writeAll(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    throw new TaskApiError('STORAGE_ERROR', 'Penyimpanan penuh atau tidak tersedia');
  }
}

/* ---------------- Mode localStorage (Sprint 1) ---------------- */

async function localListTasks(): Promise<Task[]> {
  const saved = readSaved();
  if (saved) return saved;
  const sample = createSampleTasks();
  try {
    writeAll(sample);
  } catch {
    // Penyimpanan tidak tersedia: data contoh tetap ditampilkan untuk sesi ini.
  }
  return sample;
}

async function localCreateTask(input: TaskInput): Promise<Task> {
  const fields = validateTask(input);
  if (Object.keys(fields).length > 0) {
    throw new TaskApiError('VALIDATION_ERROR', 'Isian tugas belum benar', fields);
  }
  const tasks = await localListTasks();
  const task: Task = {
    ...input,
    title: input.title.trim(),
    notes: input.notes.trim(),
    id: newId(),
    done: false,
  };
  writeAll([...tasks, task]);
  return task;
}

async function localUpdateTask(
  id: string,
  changes: Partial<TaskInput & { done: boolean }>,
): Promise<Task> {
  const tasks = await localListTasks();
  const current = tasks.find((t) => t.id === id);
  if (!current) throw new TaskApiError('NOT_FOUND', 'Tugas tidak ditemukan');

  const merged: Task = { ...current, ...changes };
  const fields = validateTask(merged);
  if (Object.keys(fields).length > 0) {
    throw new TaskApiError('VALIDATION_ERROR', 'Isian tugas belum benar', fields);
  }
  merged.title = merged.title.trim();
  merged.notes = merged.notes.trim();
  writeAll(tasks.map((t) => (t.id === id ? merged : t)));
  return merged;
}

/* ---------------- Mode server (Sprint 2, US-07) ---------------- */

interface ErrorBody {
  error?: { code?: string; message?: string; fields?: TaskErrors };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    // Server tidak terjangkau: Beranda menampilkan pesan gagal dimuat + Coba lagi (US-07 k7).
    throw new TaskApiError('STORAGE_ERROR', 'Server tidak dapat dihubungi');
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    // Jawaban bukan JSON (misalnya halaman galat dari hosting).
  }

  if (!res.ok) {
    const e = (body as ErrorBody | null)?.error;
    const code: ErrorCode =
      e?.code === 'VALIDATION_ERROR' || e?.code === 'NOT_FOUND' ? e.code : 'STORAGE_ERROR';
    throw new TaskApiError(code, e?.message ?? 'Server gagal memproses permintaan', e?.fields);
  }
  if (body === null) {
    throw new TaskApiError('STORAGE_ERROR', 'Jawaban server tidak dapat dibaca');
  }
  return body as T;
}

async function remoteListTasks(): Promise<Task[]> {
  const body = await request<{ tasks?: Task[] }>(serverUrl());
  if (!Array.isArray(body.tasks)) {
    throw new TaskApiError('STORAGE_ERROR', 'Jawaban server tidak dapat dibaca');
  }
  return body.tasks;
}

async function remoteCreateTask(input: TaskInput): Promise<Task> {
  // Aturan yang sama dicek lebih dulu agar tidak perlu ke server untuk isian yang jelas salah.
  const fields = validateTask(input);
  if (Object.keys(fields).length > 0) {
    throw new TaskApiError('VALIDATION_ERROR', 'Isian tugas belum benar', fields);
  }
  const payload = { ...input, title: input.title.trim(), notes: input.notes.trim() };
  const body = await request<{ task: Task }>(serverUrl(), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return body.task;
}

async function remoteUpdateTask(
  id: string,
  changes: Partial<TaskInput & { done: boolean }>,
): Promise<Task> {
  const body = await request<{ task: Task }>(`${serverUrl()}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
  return body.task;
}

/* ---------------- Fungsi yang dipakai aplikasi ---------------- */

/** GET /api/tasks */
export async function listTasks(): Promise<Task[]> {
  return useServer() ? remoteListTasks() : localListTasks();
}

/** POST /api/tasks */
export async function createTask(input: TaskInput): Promise<Task> {
  return useServer() ? remoteCreateTask(input) : localCreateTask(input);
}

/** PATCH /api/tasks/:id */
export async function updateTask(
  id: string,
  changes: Partial<TaskInput & { done: boolean }>,
): Promise<Task> {
  return useServer() ? remoteUpdateTask(id, changes) : localUpdateTask(id, changes);
}