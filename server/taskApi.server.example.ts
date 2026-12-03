// CONTOH untuk S2-05: isi baru src/api/taskApi.ts yang memanggil server.
// Saya belum melihat taskApi.ts asli kalian, jadi sesuaikan nama tipe, TaskApiError,
// dan import-nya dengan kode yang sudah ada. Tiga fungsi dan kode galatnya tetap sama
// dengan kontrak 8c, sehingga TaskContext dan layar tidak perlu diubah.
const BASE = (import.meta.env.VITE_API_URL ?? "") + "/api/tasks";

export type Task = {
  id: string; title: string; course: string; type: "individu" | "kelompok";
  dueDate: string; notes: string; done: boolean;
};
type NewTask = Omit<Task, "id" | "done">;

// Jika TaskApiError sudah ada di kode kalian, hapus kelas ini dan pakai yang lama.
export class TaskApiError extends Error {
  constructor(public code: "VALIDATION_ERROR" | "NOT_FOUND" | "STORAGE_ERROR",
              message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  } catch {
    // server tidak terjangkau -> layar menampilkan "gagal dimuat" + tombol Coba lagi (US-07 k7)
    throw new TaskApiError("STORAGE_ERROR", "Server tidak dapat dihubungi");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = body?.error;
    throw new TaskApiError(e?.code ?? "STORAGE_ERROR", e?.message ?? "Terjadi kesalahan", e?.fields);
  }
  return body as T;
}

export const listTasks = async (): Promise<Task[]> =>
  (await request<{ tasks: Task[] }>(BASE)).tasks;

export const createTask = async (input: NewTask): Promise<Task> =>
  (await request<{ task: Task }>(BASE, { method: "POST", body: JSON.stringify(input) })).task;

export const updateTask = async (id: string, patch: Partial<NewTask & { done: boolean }>): Promise<Task> =>
  (await request<{ task: Task }>(`${BASE}/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(patch) })).task;
