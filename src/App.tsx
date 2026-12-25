import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';

const TaskFormPage = lazy(() =>
  import('./pages/TaskFormPage').then((m) => ({ default: m.TaskFormPage })),
);
const TasksPage = lazy(() =>
  import('./pages/TasksPage').then((m) => ({ default: m.TasksPage })),
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })),
);
const ArchivePage = lazy(() =>
  import('./pages/ArchivePage').then((m) => ({ default: m.ArchivePage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

export default function App() {
  return (
    <Suspense fallback={<p className="caption">Memuat...</p>}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tugas" element={<TasksPage />} />
          <Route path="/kalender" element={<CalendarPage />} />
          <Route path="/arsip" element={<ArchivePage />} />
          <Route path="/tambah" element={<TaskFormPage />} />
          <Route path="/ubah/:id" element={<TaskFormPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
