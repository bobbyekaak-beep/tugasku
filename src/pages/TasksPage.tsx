import { Link } from 'react-router-dom';
import { TaskCard } from '../components/TaskCard';
import { useTasks } from '../context/TaskContext';

export function TasksPage() {
  const { tasks, status, reload } = useTasks();
  const active = tasks.filter((task) => !task.done && !task.cancelled);

  return (
    <section className="geraldy-page">
      <header className="geraldy-page-head">
        <div>
          <p className="geraldy-eyebrow">DAFTAR TUGAS</p>
          <h1>Tugas Saya</h1>
          <p>Semua tugas yang masih perlu dikerjakan.</p>
        </div>
        <Link className="geraldy-primary" to="/tambah">
          + Tambah Tugas
        </Link>
      </header>

      {status === 'loading' && <p>Memuat tugas...</p>}
      {status === 'error' && (
        <div className="geraldy-empty">
          <p>Tugas gagal dimuat.</p>
          <button onClick={reload}>Coba lagi</button>
        </div>
      )}
      {status === 'ready' && active.length === 0 && (
        <div className="geraldy-empty">
          <h2>Belum ada tugas aktif</h2>
          <p>Tambahkan tugas kuliah agar lebih mudah mengatur tenggat.</p>
          <Link to="/tambah">Tambah tugas</Link>
        </div>
      )}
      <ul className="task-list">
        {active.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </ul>
    </section>
  );
}
