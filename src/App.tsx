import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Ambient } from './components/Brand';
import { Shell } from './components/Shell';
import { useAuth } from './context/AuthContext';
import { useSettings } from './context/SettingsContext';
import { HomePage } from './pages/HomePage';
import { LoginPage, OnboardingPage, RegisterPage } from './pages/AuthPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { TasksPage } from './pages/TasksPage';

const TaskFormPage = lazy(() =>
  import('./pages/TaskFormPage').then((m) => ({ default: m.TaskFormPage })),
);
const DetailPage = lazy(() =>
  import('./pages/DetailPage').then((m) => ({ default: m.DetailPage })),
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })),
);
const ArchivePage = lazy(() =>
  import('./pages/ArchivePage').then((m) => ({ default: m.ArchivePage })),
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePages').then((m) => ({ default: m.ProfilePage })),
);
const ProfileSectionPage = lazy(() =>
  import('./pages/ProfilePages').then((m) => ({ default: m.ProfileSectionPage })),
);

function Private({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { settings } = useSettings();
  if (!user) return <Navigate to={settings.onboarded ? '/masuk' : '/mulai'} replace />;
  return <>{children}</>;
}

function Public({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <Ambient />
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <Suspense fallback={<p className="loading">Memuat…</p>}>
        <Routes>
          <Route
            path="/mulai"
            element={
              <Public>
                <OnboardingPage />
              </Public>
            }
          />
          <Route
            path="/masuk"
            element={
              <Public>
                <LoginPage />
              </Public>
            }
          />
          <Route
            path="/daftar"
            element={
              <Public>
                <RegisterPage />
              </Public>
            }
          />

          <Route
            element={
              <Private>
                <Shell />
              </Private>
            }
          >
            <Route path="/" element={<HomePage />} />
            <Route path="/tugas" element={<TasksPage />} />
            <Route path="/tugas/baru" element={<TaskFormPage />} />
            <Route path="/tugas/:id" element={<DetailPage />} />
            <Route path="/tugas/:id/ubah" element={<TaskFormPage />} />
            <Route path="/kalender" element={<CalendarPage />} />
            <Route path="/arsip" element={<ArchivePage />} />
            <Route path="/profil" element={<ProfilePage />} />
            <Route path="/profil/:section" element={<ProfileSectionPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
