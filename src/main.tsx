import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { TaskProvider } from './context/TaskContext';
import { ToastProvider } from './context/ToastContext';
import './styles/app.css';

// Versi satu-file (VITE_HASH=1) memakai alamat berawalan # supaya bisa dibuka langsung dari berkas.
const Router = import.meta.env.VITE_HASH ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <SettingsProvider>
        <AuthProvider>
          <TaskProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </TaskProvider>
        </AuthProvider>
      </SettingsProvider>
    </Router>
  </StrictMode>,
);

// PWA: daftarkan service worker hanya pada hasil build.
if (import.meta.env.PROD && !import.meta.env.VITE_HASH && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((err) => console.error('Service worker gagal didaftarkan', err));
  });
}
