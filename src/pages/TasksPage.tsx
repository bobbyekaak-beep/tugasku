import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import {
  EmptyState,
  LinkButton,
  PageHeader,
  SectionHead,
  TaskCard,
} from '../components/ui';
import { useTasks } from '../context/TaskContext';
import { useTaskToggle } from '../hooks/useTaskToggle';
import { byDue, isPriority } from '../utils/tasks';

type Filter = 'semua' | 'individu' | 'kelompok' | 'selesai';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'individu', label: 'Individu' },
  { id: 'kelompok', label: 'Kelompok' },
  { id: 'selesai', label: 'Selesai' },
];

export function TasksPage() {
  const { tasks } = useTasks();
  const toggle = useTaskToggle();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('semua');

  const { near, rest, done } = useMemo(() => {
    const term = q.trim().toLowerCase();
    const match = (t: { title: string; course: string; notes: string }) =>
      !term || [t.title, t.course, t.notes].some((s) => s.toLowerCase().includes(term));
    const active = tasks
      .filter(
        (t) =>
          t.status === 'active' && match(t) && (filter === 'semua' || t.type === filter),
      )
      .sort(byDue);
    return {
      near: active.filter(isPriority),
      rest: active.filter((t) => !isPriority(t)),
      done: tasks
        .filter((t) => t.status === 'done' && match(t))
        .sort((a, b) => (b.closedAt ?? '').localeCompare(a.closedAt ?? '')),
    };
  }, [tasks, q, filter]);

  const showDone = filter === 'selesai';
  const empty = showDone ? done.length === 0 : near.length + rest.length === 0;

  return (
    <section className="page">
      <PageHeader
        title="Daftar Tugas"
        back="/"
        right={
          <LinkButton to="/tugas/baru" icon="plus" className="desktop-only">
            Tambah Tugas
          </LinkButton>
        }
      />

      <div className="search glass">
        <Icon name="search" size={19} />
        <input
          type="search"
          placeholder="Cari tugas…"
          aria-label="Cari tugas"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="chips" role="tablist" aria-label="Filter tugas">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={`chip${filter === f.id ? ' is-active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {empty ? (
        <EmptyState
          icon={q ? 'search' : 'tasks'}
          title={
            q
              ? 'Tugas tidak ditemukan'
              : showDone
                ? 'Belum ada tugas selesai'
                : 'Belum ada tugas'
          }
          text={
            q
              ? `Tidak ada hasil untuk "${q}".`
              : showDone
                ? 'Tugas yang kamu selesaikan akan muncul di sini.'
                : 'Tambahkan tugas pertamamu.'
          }
          action={
            !q && !showDone ? (
              <LinkButton to="/tugas/baru" icon="plus">
                Tambah Tugas
              </LinkButton>
            ) : undefined
          }
        />
      ) : showDone ? (
        <>
          <SectionHead title="Tugas Selesai" to="/arsip" linkLabel="Buka Arsip" />
          <div className="stack grid-2">
            {done.map((t) => (
              <TaskCard key={t.id} task={t} onToggle={toggle} showCaption={false} />
            ))}
          </div>
        </>
      ) : (
        <>
          {near.length > 0 && (
            <>
              <SectionHead title="Mendekati Tenggat" />
              <div className="stack grid-2">
                {near.map((t) => (
                  <TaskCard key={t.id} task={t} onToggle={toggle} showCaption={false} />
                ))}
              </div>
            </>
          )}
          {rest.length > 0 && (
            <>
              <SectionHead title="Tugas Lainnya" />
              <div className="stack grid-2">
                {rest.map((t) => (
                  <TaskCard key={t.id} task={t} onToggle={toggle} showCaption={false} />
                ))}
              </div>
            </>
          )}
        </>
      )}
      <p className="archive-link">
        <Link to="/arsip" className="link-sm">
          <Icon name="archive" size={15} /> Lihat arsip tugas
        </Link>
      </p>
    </section>
  );
}
