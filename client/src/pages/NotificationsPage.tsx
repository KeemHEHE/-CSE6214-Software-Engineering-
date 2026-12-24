import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Notification, Role } from '../api';
import { useAuth } from '../auth/AuthContext';
import { NOTIFICATIONS_CHANGED } from '../components/NotificationBell';
import { friendlyTime } from '../format';

// Where a notification opens. Officer-only links (/reports/...) fall back to the user's home page
// for other roles, and notifications without a link use a sensible default for their type.
function targetFor(n: Notification, role: Role): string {
  const isStaff = role === 'OFFICER' || role === 'ADMIN';
  if (n.link && (isStaff || !n.link.startsWith('/reports'))) return n.link;
  switch (n.type) {
    case 'task_assigned':
    case 'task_reassigned':
      return '/worker';
    case 'task_completed':
    case 'task_missed':
    case 'tasks_generated':
      return isStaff ? '/tasks' : '/';
    case 'report_resolved':
    case 'report_rejected':
      return '/my-reports';
    case 'new_report':
    case 'escalation':
      return isStaff ? '/reports' : '/';
    default:
      return '/';
  }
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

      <div className="toolbar">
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
        {visible.map((n) => {
          const urgent = n.type === 'escalation';
          return (
            <li
              key={n.notification_id}
              style={{
                padding: '12px 14px',
                margin: '8px 0',
                border: `1px solid ${urgent ? 'var(--danger)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-sm)',
                background: urgent ? 'var(--danger-bg)' : n.is_read ? 'var(--surface)' : 'var(--primary-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span
                  aria-label={n.is_read ? 'Read' : 'Unread'}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    marginTop: 6,
                    flex: 'none',
                    background: n.is_read ? 'transparent' : '#2563eb',
                  }}
                />
                <div>
                  <div style={{ fontWeight: n.is_read ? 400 : 700, color: urgent ? 'var(--danger)' : undefined }}>{n.message}</div>
                  <small style={{ color: 'var(--text-muted)' }}>{friendlyTime(n.created_at)}</small>
                </div>
              </div>
              <button onClick={() => handleOpen(n)}>Open ›</button>
            </li>
          );
        })}
      </ul>

      <p className="hint">
        Emails for these events can be switched on or off in <Link to="/profile">Profile</Link>.
      </p>
    </div>
  );
}
