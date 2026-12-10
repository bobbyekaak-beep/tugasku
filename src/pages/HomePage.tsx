import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { EmptyState, LinkButton, SectionHead, TaskCard } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useTasks } from '../context/TaskContext';
import { useTaskToggle } from '../hooks/useTaskToggle';
import { addDays, todayString } from '../utils/deadline';
import { byDue, isPriority } from '../utils/tasks';

export function HomePage() {
  const { user } = useAuth();
  const { tasks } = useTasks();
  const { settings } = useSettings();
  const toggle = useTaskToggle();
  const [tipOpen, setTipOpen] = useState(true);

  const { priority, others, doneWeek } = useMemo(() => {
    const active = tasks.filter((t) => t.status === 'active').sort(byDue);
    const weekAgo = addDays(todayString(), -7);
    return {
      priority: active.filter(isPriority),
      others: active.filter((t) => !isPriority(t)),
      doneWeek: tasks.filter(
        (t) => t.status === 'done' && t.closedAt && t.closedAt >= weekAgo,
      ).length,
    };
  }, [tasks]);

  const first = user?.name.split(' ')[0] ?? '';
  const sub =
    priority.length > 0
      ? `${priority.length} tugas perlu segera dikerjakan.`
      : tasks.some((t) => t.status === 'active')
        ? 'Tidak ada tugas mendesak. Tetap semangat!'
        : 'Belum ada tugas. Yuk catat tugas pertamamu.';

  return (
    <section className="page home">
      <header className="home__head">
        <span className="avatar-ring" aria-hidden="true">
          <Icon name="user" size={22} />
        </span>
        <div className="home__greet">
          <h1>Halo, {first}</h1>
          <p>{sub}</p>
        </div>
        <LinkButton to="/tugas/baru" icon="plus" className="desktop-only home__add">
          Tambah Tugas
        </LinkButton>
      </header>

      <div className="stats desktop-only" aria-label="Ringkasan">
        <div className="stat glass">
          <span className="stat__num">{priority.length + others.length}</span>
          <span className="stat__label">Tugas aktif</span>
        </div>
        <div className="stat glass stat--hot">
          <span className="stat__num">{priority.length}</span>
          <span className="stat__label">Mendekati tenggat</span>
        </div>
        <div className="stat glass stat--ok">
          <span className="stat__num">{doneWeek}</span>
          <span className="stat__label">Selesai 7 hari terakhir</span>
        </div>
      </div>

      {settings.showTips && tipOpen && (
        <div className="tip glass" role="note">
          <Icon name="info" size={16} />
          <span>Ketuk lingkaran untuk selesai, kartu untuk detail.</span>
          <button
            type="button"
            className="tip__close"
            aria-label="Tutup tip"
            onClick={() => setTipOpen(false)}
          >
            <Icon name="x" size={15} />
          </button>
        </div>
      )}

      {tasks.filter((t) => t.status === 'active').length === 0 ? (
        <EmptyState
          icon="tasks"
          title="Belum ada tugas aktif"
          text="Catat tugas kuliahmu dan TugasKu akan mengurutkannya dari tenggat terdekat."
          action={
            <LinkButton to="/tugas/baru" icon="plus">
              Tambah Tugas
            </LinkButton>
          }
        />
      ) : (
        <div className="home__cols">
          <div className="home__col">
            <SectionHead
              title="Prioritas Mendekati Tenggat"
              sub="Kerjakan lebih dulu"
              to="/tugas"
            />
            <div className="stack">
              {priority.length === 0 ? (
                <p className="muted-note glass">
                  Tidak ada tugas yang tenggatnya dalam 3 hari. 🎉
                </p>
              ) : (
                priority.map((t) => (
                  <TaskCard key={t.id} task={t} accent onToggle={toggle} />
                ))
              )}
            </div>
          </div>
          <div className="home__col">
            <SectionHead title="Daftar Tugas Lainnya" sub="Belum mendesak" to="/tugas" />
            <div className="stack">
              {others.length === 0 ? (
                <p className="muted-note glass">Tidak ada tugas lain.</p>
              ) : (
                others.map((t) => (
                  <TaskCard key={t.id} task={t} accent onToggle={toggle} />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div className="fab-bar mobile-only">
        <LinkButton to="/tugas/baru" icon="plus" block>
          Tambah Tugas
        </LinkButton>
      </div>
    </section>
  );
}
