import {
  STORAGE_KEY,
  TaskApiError,
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from './taskApi';
import type { Task, TaskInput } from '../types/task';

const input: TaskInput = {
  title: 'Laporan Praktikum Basis Data',
  course: 'Basis Data Lanjut',
  type: 'individu',
  dueDate: '2026-11-22',
  notes: 'Dikumpulkan lewat e-belajar',
};

function savedTasks(): Task[] {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Task[];
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('taskApi', () => {
  it('lima tugas contoh dimuat satu kali dan tidak dimuat ulang setelah data tersimpan', async () => {
    const first = await listTasks();
    expect(first).toHaveLength(5);
    expect(savedTasks()).toHaveLength(5);

    await createTask(input);
    const second = await listTasks();
    expect(second).toHaveLength(6);
    expect(second.filter((t) => t.title === 'Agama')).toHaveLength(1);
  });

  it('isi penyimpanan yang rusak tidak membuat aplikasi gagal dan kembali ke data contoh', async () => {
    localStorage.setItem(STORAGE_KEY, '{bukan json yang sah');
    const tasks = await listTasks();
    expect(tasks).toHaveLength(5);
    expect(savedTasks()).toHaveLength(5);
  });

  it('createTask menyimpan tugas dengan bentuk data sesuai kontrak', async () => {
    const created = await createTask({ ...input, title: '  Laporan Praktikum  ' });
    expect(created).toEqual({
      id: expect.any(String),
      title: 'Laporan Praktikum',
      course: 'Basis Data Lanjut',
      type: 'individu',
      dueDate: '2026-11-22',
      notes: 'Dikumpulkan lewat e-belajar',
      done: false,
    });
    expect(savedTasks().some((t) => t.id === created.id)).toBe(true);
  });

  it('createTask dengan nama kosong melempar VALIDATION_ERROR dan tidak menyimpan', async () => {
    await listTasks();
    await expect(createTask({ ...input, title: '' })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { title: 'Nama tugas wajib diisi' },
    });
    expect(savedTasks()).toHaveLength(5);
  });

  it('updateTask menandai selesai dan mengubah judul, lalu tersimpan', async () => {
    const done = await updateTask('2', { done: true });
    expect(done.done).toBe(true);

    const renamed = await updateTask('2', { title: 'Finance Technology Lanjut' });
    expect(renamed.title).toBe('Finance Technology Lanjut');
    expect(renamed.done).toBe(true);

    const saved = savedTasks().find((t) => t.id === '2');
    expect(saved?.title).toBe('Finance Technology Lanjut');
    expect(saved?.done).toBe(true);
  });

  it('updateTask dengan id yang tidak ada melempar NOT_FOUND', async () => {
    const error = await updateTask('tidak-ada', { done: true }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TaskApiError);
    expect(error).toMatchObject({ code: 'NOT_FOUND', message: 'Tugas tidak ditemukan' });
  });

  it('deleteTask menghapus tugas dari penyimpanan lokal', async () => {
    await listTasks();
    await deleteTask('2');
    expect(savedTasks().some((task) => task.id === '2')).toBe(false);
  });

  it('penyimpanan yang gagal melempar STORAGE_ERROR', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('penuh');
    });
    await expect(createTask(input)).rejects.toMatchObject({ code: 'STORAGE_ERROR' });
  });

  it('memakai id cadangan bila crypto.randomUUID tidak tersedia (alamat IP jaringan lokal)', async () => {
    vi.stubGlobal('crypto', {});
    const a = await createTask(input);
    const b = await createTask({ ...input, title: 'Tugas kedua' });
    expect(a.id).toBeTruthy();
    expect(b.id).toBeTruthy();
    expect(a.id).not.toBe(b.id);
  });
});
