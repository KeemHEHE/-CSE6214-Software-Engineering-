import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Notification, Role } from '../api';
import { useAuth } from '../auth/AuthContext';
import { NOTIFICATIONS_CHANGED } from '../components/NotificationBell';

// Where a notification opens. Officer-only links (/reports/...) fall back to the user's home page
// for other roles, and notifications without a link use a sensible default for their type.
function targetFor(n: Notification, role: Role): string {
  const isStaff = role === 'OFFICER' || role === 'ADMIN';
  if (n.link && (isStaff || !n.link.startsWith('/reports'))) return n.link;
  switch (n.type) {
    case 'task_assigned':
      return '/worker';
    case 'report_resolved':
    case 'report_rejected':
      return '/reporter';
    case 'new_report':
    case 'escalation':
      return isStaff ? '/reports' : '/';
    default:
      return '/';
  }
}

function formatTime(createdAt: string): string {
  // The database stores UTC as "YYYY-MM-DD HH:MM:SS".
  const d = new Date(`${createdAt.replace(' ', 'T')}Z`);
  return Number.isNaN(d.getTime()) ? createdAt : d.toLocaleString();
}

// UC-16: list notifications newest first, open the related item, mark as read.
export function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await api.getNotifications());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unread = items.filter((n) => !n.is_read).length;
  const visible = filter === 'UNREAD' ? items.filter((n) => !n.is_read) : items;

  async function handleOpen(n: Notification) {
    if (!user) return;
    setError(null);
    try {
      if (!n.is_read) {
        await api.markNotificationRead(n.notification_id);
        window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark as read');
      return;
    }
    navigate(targetFor(n, user.role));
  }

  async function handleMarkAll() {
    setError(null);
    try {
      await api.markAllNotificationsRead();
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark all as read');
    }
  }

  return (
    <div>
      <h1>Notifications</h1>
      {error && <p className="error">{error}</p>}

      <div>
        <button onClick={() => setFilter('ALL')} disabled={filter === 'ALL'}>
          All
        </button>{' '}
        <button onClick={() => setFilter('UNREAD')} disabled={filter === 'UNREAD'}>
          Unread ({unread})
        </button>{' '}
        <button onClick={handleMarkAll} disabled={unread === 0}>
          Mark all as read
        </button>
      </div>

      {loaded && visible.length === 0 && (
        <p>{filter === 'UNREAD' ? 'You have no unread notifications.' : 'There is nothing new.'}</p>
      )}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {visible.map((n) => (
          <li
            key={n.notification_id}
            style={{
              padding: '12px 14px',
              margin: '8px 0',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              background: n.is_read ? 'var(--surface)' : 'var(--primary-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: n.is_read ? 400 : 700 }}>{n.message}</div>
              <small style={{ color: 'var(--text-muted)' }}>{formatTime(n.created_at)}</small>
            </div>
            <button onClick={() => handleOpen(n)}>Open ›</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
