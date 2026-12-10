import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useTasks } from '../context/TaskContext';
import { daysLeft } from '../utils/deadline';
import { LogoMark } from './Brand';
import { Icon, type IconName } from './Icon';

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Beranda', icon: 'home', end: true },
  { to: '/tugas', label: 'Tugas', icon: 'tasks' },
  { to: '/kalender', label: 'Kalender', icon: 'calendar' },
  { to: '/profil', label: 'Profil', icon: 'user' },
];
const SIDEBAR_NAV = [...NAV, { to: '/arsip', label: 'Arsip Tugas', icon: 'archive' as const }];

/** Layar yang tidak memakai navigasi bawah di HP (sama seperti mockup). */
function hidesBottomNav(path: string): boolean {
  return (
    path === '/tugas/baru' ||
    path === '/arsip' ||
    /^\/tugas\/[^/]+$/.test(path) ||
    /^\/tugas\/[^/]+\/ubah$/.test(path) ||
    /^\/profil\/.+/.test(path)
  );
}

function useDueReminders() {
  const { tasks } = useTasks();
  const { settings } = useSettings();
  const { user } = useAuth();

  useEffect(() => {
    if (!user || !settings.reminders || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    const key = `tugasku:notified:${user.id}:${new Date().toDateString()}`;
    if (sessionStorage.getItem(key)) return;
    const due = tasks.filter(
      (t) => t.status === 'active' && daysLeft(t.dueDate) <= settings.remindDays,
    );
    if (due.length === 0) return;
    sessionStorage.setItem(key, '1');
    new Notification('TugasKu: tenggat mendekat', {
      body:
        due.length === 1
          ? `${due[0].title} segera berakhir.`
          : `${due.length} tugas perlu segera dikerjakan.`,
      icon: '/icons/icon-192.png',
    });
  }, [tasks, settings.reminders, settings.remindDays, user]);
}

export function Shell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings, update } = useSettings();
  useDueReminders();

  // Pengguna yang sudah masuk tidak perlu melihat pengenalan lagi setelah keluar.
  useEffect(() => {
    if (!settings.onboarded) update({ onboarded: true });
  }, [settings.onboarded, update]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const hideNav = hidesBottomNav(pathname);
  const initials = (user?.name ?? '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div className={`shell${hideNav ? ' shell--no-nav' : ''}`}>
      <div className="sb-slot">
        <aside
          className={`sb${sidebarOpen ? ' is-open' : ''}`}
          aria-label="Menu utama"
          onMouseEnter={() => setSidebarOpen(true)}
          onMouseLeave={() => setSidebarOpen(false)}
          onFocus={() => setSidebarOpen(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setSidebarOpen(false);
            }
          }}
        >
          <button type="button" className="sb-brand" onClick={() => navigate('/')} aria-label="TugasKu, ke Beranda">
            <span className="sb-ico"><LogoMark size={32} /></span>
            <span className="sb-label sb-brand-text">TugasKu</span>
          </button>
          <NavLink to="/tugas/baru" className="sb-add">
            <span className="sb-ico"><Icon name="plus" size={20} /></span>
            <span className="sb-label">Tambah Tugas</span>
          </NavLink>
          <nav className="sb-nav">
            {SIDEBAR_NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}
              >
                <span className="sb-ico"><Icon name={n.icon} size={20} /></span>
                <span className="sb-label">{n.label}</span>
              </NavLink>
            ))}
          </nav>
          <button type="button" className="sb-user" onClick={() => navigate('/profil')}>
            <span className="sb-avatar">{initials}</span>
            <span className="sb-label sb-user-text">
              <strong>{user?.name}</strong>
              <small>{user?.nim || user?.email}</small>
            </span>
          </button>
        </aside>
      </div>

      <main className="main" id="main">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Navigasi bawah">
        <div className="bottom-nav__inner glass">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
            >
              <span className="nav-item__icon">
                <Icon name={n.icon} size={22} />
              </span>
              <span className="nav-item__label">{n.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
