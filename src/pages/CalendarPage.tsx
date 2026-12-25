import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { formatDate, toDateString } from '../utils/deadline';

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function CalendarPage() {
  const { tasks } = useTasks();
  const [month, setMonth] = useState(() => {
    const date = new Date();
    return { year: date.getFullYear(), month: date.getMonth() };
  });
  const [selected, setSelected] = useState(toDateString(new Date()));

  const cells = useMemo(() => {
    const first = new Date(month.year, month.month, 1);
    const offset = (first.getDay() + 6) % 7;
    const count =
      Math.ceil(
        (offset + new Date(month.year, month.month + 1, 0).getDate()) / 7,
      ) * 7;

    return Array.from({ length: count }, (_, index) => {
      const date = new Date(month.year, month.month, 1 - offset + index);
      return {
        date: toDateString(date),
        day: date.getDate(),
        inMonth: date.getMonth() === month.month,
      };
    });
  }, [month]);

  const dated = tasks.filter((task) => !task.cancelled);
  const agenda = dated.filter((task) => task.dueDate === selected);

  function shift(delta: number) {
    const date = new Date(month.year, month.month + delta, 1);
    setMonth({ year: date.getFullYear(), month: date.getMonth() });
  }

  function goToday() {
    const date = new Date();
    setMonth({ year: date.getFullYear(), month: date.getMonth() });
    setSelected(toDateString(date));
  }

  return (
    <section className="geraldy-page">
      <header className="geraldy-page-head">
        <div>
          <p className="geraldy-eyebrow">JADWAL KULIAH</p>
          <h1>Kalender</h1>
          <p>Lihat tenggat tugas berdasarkan tanggal.</p>
        </div>
        <button className="geraldy-secondary" onClick={goToday}>
          Hari ini
        </button>
      </header>

      <div className="geraldy-calendar">
        <div className="geraldy-calendar-head">
          <button onClick={() => shift(-1)} aria-label="Bulan sebelumnya">
            ‹
          </button>
          <h2>
            {MONTHS[month.month]} {month.year}
          </h2>
          <button onClick={() => shift(1)} aria-label="Bulan berikutnya">
            ›
          </button>
        </div>
        <div className="geraldy-calendar-grid">
          {WEEK.map((day) => (
            <span className="geraldy-weekday" key={day}>
              {day}
            </span>
          ))}
          {cells.map((cell) => (
            <button
              key={cell.date}
              className={[
                'geraldy-day',
                !cell.inMonth ? 'is-out' : '',
                selected === cell.date ? 'is-selected' : '',
              ].join(' ')}
              onClick={() => setSelected(cell.date)}
            >
              <span>{cell.day}</span>
              {dated.some((task) => task.dueDate === cell.date) && <i />}
            </button>
          ))}
        </div>
      </div>

      <div className="geraldy-agenda">
        <h2>Agenda {formatDate(selected)}</h2>
        {agenda.length === 0 ? (
          <p>Belum ada tenggat pada tanggal ini.</p>
        ) : (
          agenda.map((task) => (
            <Link key={task.id} to={`/ubah/${task.id}`}>
              <strong>{task.title}</strong>
              <small>
                {task.course || 'Tanpa mata kuliah'} ·{' '}
                {task.done ? 'Selesai' : 'Belum selesai'}
              </small>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
