/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { KEYS, readJSON, writeJSON } from '../lib/storage';
import { deleteFile, saveFile } from '../lib/files';
import { makeSamplePdf } from '../lib/pdf';
import type { Attachment, Task, TaskType } from '../lib/types';
import { addDays, todayString } from '../utils/deadline';
import { useAuth } from './AuthContext';

export interface TaskInput {
  title: string;
  course: string;
  type: TaskType;
  dueDate: string;
  notes: string;
  attachment?: Attachment;
}

interface Ctx {
  tasks: Task[];
  getTask: (id: string) => Task | undefined;
  addTask: (input: TaskInput) => string;
  updateTask: (id: string, input: TaskInput) => void;
  setDone: (id: string, done: boolean) => void;
  cancelTask: (id: string) => void;
  restoreTask: (id: string) => void;
  deleteTask: (id: string) => void;
  clearAll: () => void;
}

const TaskContext = createContext<Ctx | null>(null);

export const DEFAULT_COURSES = [
  'Basis Data Lanjut',
  'Finance Technology',
  'Bahasa Indonesia',
  'Agama',
  'Front End',
  'Algoritma dan Struktur Data',
  'Pemrograman Web',
  'Basis Data',
];

const newId = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);

/** Data contoh untuk akun demo, sama seperti mockup (tanggal relatif terhadap hari ini). */
async function createDemoTasks(): Promise<Task[]> {
  const now = Date.now();
  const mk = (
    title: string,
    course: string,
    type: TaskType,
    offset: number,
    notes: string,
    extra: Partial<Task> = {},
  ): Task => ({
    id: newId(),
    title,
    course,
    type,
    dueDate: addDays(todayString(), offset),
    notes,
    status: 'active',
    createdAt: now,
    ...extra,
  });

  const pdfId = newId();
  const blob = makeSamplePdf('Materi Basis Data Lanjut', [
    'Contoh berkas lampiran TugasKu.',
    '',
    '1. Normalisasi sampai BCNF',
    '2. Indexing dan query optimization',
    '3. Transaksi dan kontrol konkurensi',
  ]);
  await saveFile(pdfId, blob).catch(() => undefined);

  return [
    mk(
      'Basis Data Lanjut',
      'Basis Data Lanjut',
      'kelompok',
      1,
      'Mata kuliah ini membahas tentang pengolahan dan analisis data tingkat lanjut.',
      {
        attachment: {
          id: pdfId,
          name: 'Materi_BasisData.pdf',
          size: blob.size,
          mime: 'application/pdf',
        },
      },
    ),
    mk(
      'Finance Technology',
      'Finance Technology',
      'individu',
      3,
      'Rangkuman bab 4 tentang sistem pembayaran digital.',
    ),
    mk(
      'Bahasa Indonesia',
      'Bahasa Indonesia',
      'individu',
      6,
      'Esai argumentatif minimal 800 kata.',
    ),
    mk('Agama', 'Agama', 'individu', 12, ''),
    mk('Front End', 'Front End', 'kelompok', 20, 'Prototipe landing page responsif.'),
    mk('Algoritma dan Struktur Data', 'Algoritma dan Struktur Data', 'individu', -8, '', {
      status: 'done',
      closedAt: addDays(todayString(), -9),
    }),
    mk('Pemrograman Web', 'Pemrograman Web', 'kelompok', -11, '', {
      status: 'done',
      closedAt: addDays(todayString(), -12),
    }),
    mk('Basis Data', 'Basis Data', 'individu', -16, '', {
      status: 'done',
      closedAt: addDays(todayString(), -17),
    }),
    mk(
      'Pengantar Akuntansi',
      'Pengantar Akuntansi',
      'individu',
      -4,
      'Dibatalkan karena jadwal diganti dosen.',
      {
        status: 'cancelled',
        closedAt: addDays(todayString(), -5),
      },
    ),
  ];
}

function TaskStore({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() =>
    userId ? readJSON<Task[]>(KEYS.tasks(userId), []) : [],
  );
  // Menunggu data contoh akun demo selesai dibuat sebelum mulai menyimpan otomatis.
  const [ready, setReady] = useState(
    () =>
      !userId ||
      localStorage.getItem(KEYS.tasks(userId)) !== null ||
      userId !== 'demo-geraldy',
  );

  useEffect(() => {
    if (ready || !userId) return;
    let cancelled = false;
    createDemoTasks().then((demo) => {
      if (cancelled) return;
      setTasks(demo);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [ready, userId]);

  // Simpan otomatis setiap ada perubahan.
  useEffect(() => {
    if (userId && ready) writeJSON(KEYS.tasks(userId), tasks);
  }, [tasks, userId, ready]);

  const api = useMemo<Ctx>(() => {
    const patch = (id: string, fn: (t: Task) => Task) =>
      setTasks((prev) => prev.map((t) => (t.id === id ? fn(t) : t)));
    return {
      tasks,
      getTask: (id) => tasks.find((t) => t.id === id),
      addTask: (input) => {
        const id = newId();
        setTasks((prev) => [
          ...prev,
          { ...input, id, status: 'active', createdAt: Date.now() },
        ]);
        return id;
      },
      updateTask: (id, input) => patch(id, (t) => ({ ...t, ...input })),
      setDone: (id, done) =>
        patch(id, (t) => ({
          ...t,
          status: done ? 'done' : 'active',
          closedAt: done ? todayString() : undefined,
        })),
      cancelTask: (id) =>
        patch(id, (t) => ({ ...t, status: 'cancelled', closedAt: todayString() })),
      restoreTask: (id) =>
        patch(id, (t) => ({ ...t, status: 'active', closedAt: undefined })),
      deleteTask: (id) => {
        const t = tasks.find((x) => x.id === id);
        if (t?.attachment) void deleteFile(t.attachment.id).catch(() => undefined);
        setTasks((prev) => prev.filter((x) => x.id !== id));
      },
      clearAll: () => {
        tasks.forEach(
          (t) => t.attachment && void deleteFile(t.attachment.id).catch(() => undefined),
        );
        setTasks([]);
      },
    };
  }, [tasks]);

  return <TaskContext.Provider value={api}>{children}</TaskContext.Provider>;
}

/** Setiap pengguna punya penyimpanan sendiri; berganti akun memuat ulang data lewat key. */
export function TaskProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  return (
    <TaskStore key={userId ?? 'anon'} userId={userId}>
      {children}
    </TaskStore>
  );
}

export function useTasks(): Ctx {
  const c = useContext(TaskContext);
  if (!c) throw new Error('useTasks harus di dalam TaskProvider');
  return c;
}
