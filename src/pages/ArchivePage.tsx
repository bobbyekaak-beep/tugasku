import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { EmptyState, PageHeader } from '../components/ui';
import { useTasks } from '../context/TaskContext';
import type { TaskType } from '../lib/types';
import { formatDate } from '../utils/deadline';

type Tab = 'done' | 'cancelled';

export function ArchivePage() {
  const { tasks } = useTasks();
  const [tab, setTab] = useState<Tab>('done');
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [type, setType] = useState<'semua' | TaskType>('semua');
  const [order, setOrder] = useState<'baru' | 'lama'>('baru');

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return tasks
      .filter((t) => t.status === tab)
      .filter((t) => type === 'semua' || t.type === type)
      .filter(
        (t) => !term || [t.title, t.course].some((s) => s.toLowerCase().includes(term)),
      )
      .sort((a, b) => {
        const cmp = (a.closedAt ?? a.dueDate).localeCompare(b.closedAt ?? b.dueDate);
        return order === 'baru' ? -cmp : cmp;
      });
  }, [tasks, tab, q, type, order]);

  const counts = {
    done: tasks.filter((t) => t.status === 'done').length,
    cancelled: tasks.filter((t) => t.status === 'cancelled').length,
  };

  return (
    <section className="page page--narrow">
      <PageHeader
        title="Arsip Tugas"
        back="/profil"
        desktopBack
        right={
          <>
            <button
              type="button"
              className={`icon-btn${searchOpen ? ' is-on' : ''}`}
              aria-label="Cari"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((s) => !s)}
            >
              <Icon name="search" size={21} />
            </button>
            <button
              type="button"
              className={`icon-btn${filterOpen ? ' is-on' : ''}`}
              aria-label="Filter"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((s) => !s)}
            >
              <Icon name="filter" size={21} />
            </button>
          </>
        }
      />

      {searchOpen && (
        <div className="search glass">
          <Icon name="search" size={19} />
          <input
            autoFocus
            type="search"
            placeholder="Cari di arsip…"
            aria-label="Cari di arsip"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      )}
      {filterOpen && (
        <div className="filter-panel glass">
          <div>
            <span className="filter-panel__label">Jenis</span>
            <div className="chips">
              {(['semua', 'individu', 'kelompok'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`chip${type === v ? ' is-active' : ''}`}
                  onClick={() => setType(v)}
                >
                  {v[0].toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="filter-panel__label">Urutkan</span>
            <div className="chips">
              <button
                type="button"
                className={`chip${order === 'baru' ? ' is-active' : ''}`}
                onClick={() => setOrder('baru')}
              >
                Terbaru
              </button>
              <button
                type="button"
                className={`chip${order === 'lama' ? ' is-active' : ''}`}
                onClick={() => setOrder('lama')}
              >
                Terlama
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'done'}
          className={tab === 'done' ? 'is-active' : ''}
          onClick={() => setTab('done')}
        >
          Selesai <span>{counts.done}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'cancelled'}
          className={tab === 'cancelled' ? 'is-active' : ''}
          onClick={() => setTab('cancelled')}
        >
          Dibatalkan <span>{counts.cancelled}</span>
        </button>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon="archive"
          title={
            tab === 'done' ? 'Belum ada tugas selesai' : 'Tidak ada tugas dibatalkan'
          }
          text={
            q || type !== 'semua'
              ? 'Tidak ada yang cocok dengan pencarian atau filter.'
              : 'Tugas yang masuk arsip akan muncul di sini.'
          }
        />
      ) : (
        <div className="stack grid-2">
          {list.map((t) => (
            <Link key={t.id} to={`/tugas/${t.id}`} className="arch glass">
              <span className={`arch__icon arch__icon--${t.status}`}>
                <Icon
                  name={t.status === 'done' ? 'check' : 'x'}
                  size={16}
                  strokeWidth={3}
                />
              </span>
              <span className="arch__body">
                <strong>{t.title}</strong>
                <small className={t.status === 'done' ? 'ok' : 'muted'}>
                  {t.status === 'done' ? 'Selesai' : 'Dibatalkan'} •{' '}
                  {formatDate(t.closedAt ?? t.dueDate)}
                </small>
              </span>
              <Icon name="right" size={18} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
