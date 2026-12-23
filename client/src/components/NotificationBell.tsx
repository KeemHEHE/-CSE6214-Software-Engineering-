import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export const NOTIFICATIONS_CHANGED = 'notifications-changed';

// Bell icon in the top bar with the number of unread notifications (UC-16).
export function NotificationBell() {
  const [count, setCount] = useState(0);

  const refresh = useCallback(() => {
    api
      .getUnreadCount()
      .then((r) => setCount(r.count))
      .catch(() => undefined); // a failed poll must not break the page; try again next tick
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 30_000);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
    };
  }, [refresh]);

  return (
    <Link to="/notifications" aria-label={`Notifications, ${count} unread`} title="Notifications">
      🔔{count > 0 && <strong> {count > 99 ? '99+' : count}</strong>}
    </Link>
  );
}
