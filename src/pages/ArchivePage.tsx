import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useTasks } from '../context/TaskContext';
import { formatDate } from '../utils/deadline';

type ArchiveTab = 'done' | 'cancelled';

export function ArchivePage() {
  const { tasks, restoreTask, deleteTask } = useTasks();
  const [tab, setTab] = useState<ArchiveTab>('done');
  const [busy, setBusy] = useState<string | null>(null);
  const archived = tasks.filter((task) =>
    tab === 'done' ? task.done && !task.cancelled : task.cancelled,
  );

  async function remove(id: string) {
    if (!window.confirm('Hapus tugas ini secara permanen?')) return;
    setBusy(id);
    try {
      await deleteTask(id);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="geraldy-page">
      <header className="geraldy-page-head">
        <div>
          <p className="geraldy-eyebrow">RIWAYAT</p>
          <h1>Arsip Tugas</h1>
          <p>Tugas yang sudah selesai atau dibatalkan.</p>
        </div>
      </header>

      <div className="geraldy-tabs">
        <button
          className={tab === 'done' ? 'is-active' : ''}
          onClick={() => setTab('done')}
        >
          Selesai ({tasks.filter((task) => task.done && !task.cancelled).length})
        </button>
        <button
          className={tab === 'cancelled' ? 'is-active' : ''}
          onClick={() => setTab('cancelled')}
        >
          Dibatalkan ({tasks.filter((task) => task.cancelled).length})
        </button>
      </div>

      {archived.length === 0 ? (
        <div className="geraldy-empty">
          <h2>Belum ada arsip</h2>
          <p>Tugas yang selesai atau dibatalkan akan muncul di sini.</p>
        </div>
      ) : (
        <div className="geraldy-archive-list">
          {archived.map((task) => (
            <article className="geraldy-archive-item" key={task.id}>
              <span
                className={
                  tab === 'done'
                    ? 'geraldy-archive-mark done'
                    : 'geraldy-archive-mark'
                }
              >
                <Icon name={tab === 'done' ? 'check' : 'close'} size={17} />
              </span>
              <Link to={`/ubah/${task.id}`}>
                <strong>{task.title}</strong>
                <small>
                  {tab === 'done' ? 'Selesai' : 'Dibatalkan'} ·{' '}
                  {formatDate(task.closedAt || task.dueDate)}
                </small>
              </Link>
              <button
                disabled={busy === task.id}
                onClick={() => void remove(task.id)}
                aria-label={`Hapus ${task.title}`}
              >
                <Icon name="close" size={18} />
              </button>
              {tab === 'cancelled' && (
                <button onClick={() => void restoreTask(task.id)}>
                  Pulihkan
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
