import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { TaskProvider } from './context/TaskContext';
import { ToastProvider } from './context/ToastContext';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <SettingsProvider>
        <AuthProvider>
          <TaskProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </TaskProvider>
        </AuthProvider>
      </SettingsProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('App', () => {
  it('pengguna baru diarahkan ke layar pengenalan', () => {
    renderAt('/');
    expect(
      screen.getByRole('heading', { name: 'Atur Tugas Lebih Mudah' }),
    ).toBeInTheDocument();
  });

  it('form daftar menolak isian kosong', async () => {
    renderAt('/daftar');
    await userEvent.click(screen.getByRole('button', { name: 'Daftar Sekarang' }));
    expect(screen.getByText('Nama lengkap minimal 3 karakter')).toBeInTheDocument();
    expect(screen.getByText('Password minimal 8 karakter')).toBeInTheDocument();
  });

  it('akun demo masuk ke Beranda dengan tugas contoh terurut', async () => {
    renderAt('/masuk');
    await userEvent.click(screen.getByRole('button', { name: /akun demo/ }));
    expect(await screen.findByText('Halo, Geraldy')).toBeInTheDocument();
    const priority = screen.getByText('Prioritas Mendekati Tenggat');
    const others = screen.getByText('Daftar Tugas Lainnya');
    expect(priority.compareDocumentPosition(others)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('menandai tugas selesai memindahkannya dari daftar aktif', async () => {
    renderAt('/masuk');
    await userEvent.click(screen.getByRole('button', { name: /akun demo/ }));
    const btn = await screen.findByRole('button', { name: /Tandai selesai: Agama/ });
    await userEvent.click(btn);
    await screen.findByText(/"Agama" ditandai selesai/);
    expect(
      screen.queryByRole('button', { name: /Tandai selesai: Agama/ }),
    ).not.toBeInTheDocument();
  });
});
