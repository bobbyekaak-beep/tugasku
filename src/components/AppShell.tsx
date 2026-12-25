import { NavLink, Outlet } from 'react-router-dom';
import { Icon } from './Icon';

const links = [
  { to: '/', label: 'Beranda', icon: 'home' as const, end: true },
  { to: '/tugas', label: 'Tugas', icon: 'tasks' as const },
  { to: '/kalender', label: 'Kalender', icon: 'calendar' as const },
  { to: '/arsip', label: 'Arsip', icon: 'archive' as const },
];

export function AppShell() {
  return (
    <div className="geraldy-shell">
      <aside className="geraldy-sidebar">
        <NavLink to="/" className="geraldy-brand">
          TugasKu
        </NavLink>
        <NavLink to="/tambah" className="geraldy-add">
          <Icon name="plus" size={19} />
          Tambah Tugas
        </NavLink>
        <nav>
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? 'geraldy-nav is-active' : 'geraldy-nav'
              }
            >
              <Icon name={item.icon} size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="geraldy-sidebar-foot">Kelompok Josjis</p>
      </aside>

      <main className="geraldy-main">
        <Outlet />
      </main>

      <nav className="geraldy-mobile-nav" aria-label="Navigasi bawah">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              isActive ? 'geraldy-mobile-link is-active' : 'geraldy-mobile-link'
            }
          >
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
