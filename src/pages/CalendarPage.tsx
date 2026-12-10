import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { LinkButton, PageHeader, SectionHead } from '../components/ui';
import { useTasks } from '../context/TaskContext';
import type { Task } from '../lib/types';
import {
  MONTHS_LONG,
  WEEKDAYS_SHORT,
  daysLeft,
  formatDate,
  formatDayMonth,
  toDateString,
  todayString,
} from '../utils/deadline';
import { accentTone } from '../components/ui';

interface Cell {
  date: string;
  day: number;
  inMonth: boolean;
}

function buildGrid(year: number, month: number): Cell[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Senin = 0
  const cells: Cell[] = [];
  const total = Math.ceil((offset + new Date(year, month + 1, 0).getDate()) / 7) * 7;
  for (let i = 0; i < total; i++) {
    const d = new Date(year, month, 1 - offset + i);
    cells.push({
      date: toDateString(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
    });
  }
  return cells;
}

function dotTone(t: Task): string {
  if (t.status === 'done') return 'done';
  return accentTone(t);
}

export function CalendarPage() {
  const { tasks } = useTasks();
  const today = todayString();
  const [view, setView] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [selected, setSelected] = useState(today);

  const cells = useMemo(() => buildGrid(view.y, view.m), [view]);
  const byDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks
      .filter((t) => t.status !== 'cancelled')
      .forEach((t) => map.set(t.dueDate, [...(map.get(t.dueDate) ?? []), t]));
    return map;
  }, [tasks]);

  const shift = (delta: number) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };
  const goToday = () => {
    const d = new Date();
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(today);
  };

  const agenda = byDate.get(selected) ?? [];
  const agendaTitle =
    selected === today ? 'Agenda Hari Ini' : `Agenda ${formatDayMonth(selected)}`;

  return (
    <section className="page">
      <PageHeader
        title="Kalender"
        right={
          <button
            type="button"
            className="icon-btn"
            aria-label="Ke hari ini"
            onClick={goToday}
          >
            <Icon name="calendarCheck" size={22} />
          </button>
        }
      />

      <div className="cal-layout">
        <div className="cal glass">
          <div className="cal__nav">
            <button
              type="button"
              className="icon-btn"
              aria-label="Bulan sebelumnya"
              onClick={() => shift(-1)}
            >
              <Icon name="left" size={20} />
            </button>
            <h2 aria-live="polite">
              {MONTHS_LONG[view.m]} {view.y}
            </h2>
            <button
              type="button"
              className="icon-btn"
              aria-label="Bulan berikutnya"
              onClick={() => shift(1)}
            >
              <Icon name="right" size={20} />
            </button>
          </div>

          <div
            className="cal__grid"
            role="grid"
            aria-label={`Kalender ${MONTHS_LONG[view.m]} ${view.y}`}
          >
            {WEEKDAYS_SHORT.map((d) => (
              <span key={d} className="cal__dow" role="columnheader">
                {d}
              </span>
            ))}
            {cells.map((c) => {
              const list = byDate.get(c.date) ?? [];
              const isToday = c.date === today;
              const isSel = c.date === selected;
              const tones = [...new Set(list.map(dotTone))].slice(0, 3);
              return (
                <button
                  key={c.date}
                  type="button"
                  role="gridcell"
                  aria-selected={isSel}
                  aria-label={`${formatDate(c.date)}${list.length ? `, ${list.length} tugas` : ''}`}
                  className={`cal__day${c.inMonth ? '' : ' is-out'}${isToday ? ' is-today' : ''}${isSel ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelected(c.date);
                    if (!c.inMonth) {
                      const d = new Date(c.date + 'T00:00:00');
                      setView({ y: d.getFullYear(), m: d.getMonth() });
                    }
                  }}
                >
                  <span className="cal__num">{c.day}</span>
                  <span className="cal__dots">
                    {tones.map((tn) => (
                      <i key={tn} className={`dot dot--${tn}`} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="agenda">
          <SectionHead title={agendaTitle} to="/tugas" />
          <div className="agenda__list glass">
            {agenda.length === 0 ? (
              <p className="agenda__empty">Tidak ada tugas di tanggal ini.</p>
            ) : (
              agenda.map((t) => (
                <Link key={t.id} to={`/tugas/${t.id}`} className="agenda__item">
                  <i className={`dot dot--${dotTone(t)}`} />
                  <span>
                    <strong>{t.title}</strong>
                    <small>
                      {formatDate(t.dueDate)}
                      {t.status === 'done'
                        ? ' • Selesai'
                        : daysLeft(t.dueDate) < 0
                          ? ' • Terlambat'
                          : ''}
                    </small>
                  </span>
                  <Icon name="right" size={18} />
                </Link>
              ))
            )}
          </div>
          <LinkButton
            to={`/tugas/baru?tanggal=${selected}`}
            variant="outline"
            icon="plus"
            block
            className="agenda__add"
          >
            Tambah tugas di {formatDayMonth(selected)}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
