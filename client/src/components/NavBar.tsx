import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Role } from '../api';
import { useAuth } from '../auth/AuthContext';
import { NotificationBell } from './NotificationBell';

const ROLE_LABEL: Record<Role, string> = {
  STUDENT_STAFF: 'Student',
  WORKER: 'Worker',
  OFFICER: 'Officer',
  ADMIN: 'Admin',
};

// Top menu per role, following the wireframes (Section 6): officers and admins share one menu,
// only admins see Users, workers get Today's Tasks and Upcoming, students get My Reports.
const MENUS: Record<Role, { to: string; text: string; end?: boolean }[]> = {
  STUDENT_STAFF: [
    { to: '/my-reports', text: 'My Reports' },
    { to: '/report', text: 'Report a Problem' },
    { to: '/recycling-points', text: 'Recycling Points' },
    { to: '/map', text: 'Map' },
    { to: '/leaderboard', text: 'Leaderboard' },
  ],
  WORKER: [
    { to: '/worker', text: "Today's Tasks", end: true },
    { to: '/worker/upcoming', text: 'Upcoming' },
    { to: '/map', text: 'Map' },
    { to: '/profile', text: 'Profile' },
  ],
  OFFICER: [
    { to: '/dashboard', text: 'Dashboard' },
    { to: '/reports', text: 'Reports' },
    { to: '/tasks', text: 'Tasks' },
    { to: '/schedules', text: 'Schedules' },
    { to: '/points', text: 'Points & Bins' },
    { to: '/map', text: 'Map' },
  ],
  ADMIN: [
    { to: '/dashboard', text: 'Dashboard' },
    { to: '/reports', text: 'Reports' },
    { to: '/tasks', text: 'Tasks' },
    { to: '/schedules', text: 'Schedules' },
    { to: '/points', text: 'Points & Bins' },
    { to: '/map', text: 'Map' },
    { to: '/admin', text: 'Users' },
  ],
};

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setName(null);
      return;
    }
    api
      .getMe()
      .then((p) => setName(p.name))
      .catch(() => setName(null));
  }, [user]);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <nav>
      <Link to="/" className="brand">
        ♻ EcoBin MMU
      </Link>
      {user &&
        MENUS[user.role].map((m) => (
          <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
            {m.text}
          </NavLink>
        ))}
      {user && <NotificationBell />}
      {user && (
        <div className="user-menu">
          <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {name ?? 'Account'} ({ROLE_LABEL[user.role]}) ▾
          </button>
          {open && (
            <div className="menu" role="menu">
              <Link to="/profile" onClick={() => setOpen(false)}>
                Profile
              </Link>
              <button type="button" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
        </div>
      )}
      {!user && <Link to="/login">Login</Link>}
    </nav>
  );
}
