import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { formatDate, toDateString } from '../utils/deadline';

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const WEEK = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'];

export function CalendarPage() {
  const { tasks } = useTasks();
  const [month, setMonth] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; });
  const [selected, setSelected] = useState(toDateString(new Date()));
  const cells = useMemo(() => {
    const first = new Date(month.year, month.month, 1);
    const offset = (first.getDay() + 6) % 7;
    const count = Math.ceil((offset + new Date(month.year, month.month + 1, 0).getDate()) / 7) * 7;
    return Array.from({ length: count }, (_, i) => { const d = new Date(month.year, month.month, 1 - offset + i); return { date: toDateString(d), day: d.getDate(), inMonth: d.getMonth() === month.month }; });
  }, [month]);
  const dated = tasks.filter(t => !t.cancelled);
  const agenda = dated.filter(t => t.dueDate === selected);
  function shift(delta: number) { const d = new Date(month.year, month.month + delta, 1); setMonth({ year: d.getFullYear(), month: d.getMonth() }); }
  return (
    <section className="geraldy-page">
      <header className="geraldy-page-head"><div><p className="geraldy-eyebrow">JADWAL KULIAH</p><h1>Kalender</h1><p>Lihat tenggat tugas berdasarkan tanggal.</p></div><button className="geraldy-secondary" onClick={() => { const d = new Date(); setMonth({year:d.getFullYear(),month:d.getMonth()}); setSelected(toDateString(d)); }}>Hari ini</button></header>
      <div className="geraldy-calendar">
        <div className="geraldy-calendar-head"><button onClick={() => shift(-1)} aria-label="Bulan sebelumnya">‹</button><h2>{MONTHS[month.month]} {month.year}</h2><button onClick={() => shift(1)} aria-label="Bulan berikutnya">›</button></div>
        <div className="geraldy-calendar-grid">{WEEK.map(d => <span className="geraldy-weekday" key={d}>{d}</span>)}{cells.map(c => <button key={c.date} className={`geraldy-day ${!c.inMonth ? 'is-out' : ''} ${selected === c.date ? 'is-selected' : ''}`} onClick={() => setSelected(c.date)}><span>{c.day}</span>{dated.some(t => t.dueDate === c.date) && <i />}</button>)}</div>
      </div>
      <div className="geraldy-agenda"><h2>Agenda {formatDate(selected)}</h2>{agenda.length === 0 ? <p>Belum ada tenggat pada tanggal ini.</p> : agenda.map(t => <Link key={t.id} to={`/ubah/${t.id}`}><strong>{t.title}</strong><small>{t.course || 'Tanpa mata kuliah'} · {t.done ? 'Selesai' : 'Belum selesai'}</small></Link>)}</div>
    </section>
  );
}
