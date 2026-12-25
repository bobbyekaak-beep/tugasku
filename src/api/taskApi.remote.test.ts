import { createTask, deleteTask, listTasks, updateTask } from './taskApi.remote';
import type { TaskInput } from '../types/task';

const input: TaskInput = {
  title: '  Laporan Praktikum  ',
  course: 'Basis Data Lanjut',
  type: 'individu',
  dueDate: '2026-12-10',
  notes: '',
};

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('taskApi mode server', () => {
  it('listTasks memanggil GET /api/tasks dan mengembalikan daftar tugas', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse(200, { tasks: [{ id: '1' }] }));
    vi.stubGlobal('fetch', fetchMock);

    const tasks = await listTasks();

    expect(fetchMock).toHaveBeenCalledWith('/api/tasks', expect.anything());
    expect(tasks).toEqual([{ id: '1' }]);
  });

  it('createTask mengirim POST dengan nama yang sudah dirapikan', async () => {
    const created = { ...input, title: 'Laporan Praktikum', id: 'abc', done: false };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(201, { task: created }));
    vi.stubGlobal('fetch', fetchMock);

    const task = await createTask(input);

    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body).title).toBe('Laporan Praktikum');
    expect(task).toEqual(created);
  });

  it('createTask dengan nama kosong melempar VALIDATION_ERROR tanpa memanggil server', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(createTask({ ...input, title: '' })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { title: 'Nama tugas wajib diisi' },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('updateTask dengan id yang tidak ada melempar NOT_FOUND dari jawaban 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse(404, {
          error: { code: 'NOT_FOUND', message: 'Tugas tidak ditemukan' },
        }),
      ),
    );

    await expect(updateTask('salah', { done: true })).rejects.toMatchObject({
      code: 'NOT_FOUND',
      message: 'Tugas tidak ditemukan',
    });
  });

  it('deleteTask memanggil DELETE /api/tasks/:id dan menerima 204', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteTask('task-1')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/tasks/task-1',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  it('server tidak terjangkau melempar STORAGE_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(listTasks()).rejects.toMatchObject({ code: 'STORAGE_ERROR' });
  });
});
