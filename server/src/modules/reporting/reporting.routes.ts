// M5 Recycling Performance Reporting and Notifications: dashboard, export,
// notifications, escalation. Also owns OPT-03 (trend analysis), per the
// subsystem ownership table.
import { Router } from 'express';
import { db } from '../../db';
import { requireAuth, requireRole } from '../../middleware/auth';

export const reportingRouter = Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

// Quote a CSV field if it contains a comma, quote or newline.
function csvField(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// FR-26, FR-27: performance dashboard.
reportingRouter.get('/dashboard', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const from = (req.query.from as string) ?? '2000-01-01';
  const to = (req.query.to as string) ?? '2100-01-01';
  if (!DATE_RE.test(from) || !DATE_RE.test(to)) {
    return res.status(400).json({ error: 'from and to must be dates in YYYY-MM-DD format' });
  }
  if (from > to) return res.status(400).json({ error: 'from must not be after to' });

  const weightByType = db
    .prepare(
      `SELECT b.waste_type, COALESCE(SUM(cr.weight_kg), 0) AS total_kg
       FROM COLLECTION_RECORD cr
       JOIN BIN b ON b.bin_id = cr.bin_id
       WHERE date(cr.recorded_at) BETWEEN ? AND ?
       GROUP BY b.waste_type`
    )
    .all(from, to);

  const weightByPoint = db
    .prepare(
      `SELECT p.name AS point_name, COALESCE(SUM(cr.weight_kg), 0) AS total_kg
       FROM COLLECTION_RECORD cr
       JOIN BIN b ON b.bin_id = cr.bin_id
       JOIN RECYCLING_POINT p ON p.point_id = b.point_id
       WHERE date(cr.recorded_at) BETWEEN ? AND ?
       GROUP BY p.point_id
       ORDER BY total_kg DESC
       LIMIT 5`
    )
    .all(from, to);

  // WF4 note 1: the date range applies to every figure on the page (FR-26).
  const openReports = db
    .prepare(
      `SELECT COUNT(*) AS count FROM WASTE_REPORT
       WHERE status IN ('SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED') AND date(created_at) BETWEEN ? AND ?`
    )
    .get(from, to) as { count: number };

  // FR-27: overdue = not completed by the end of the scheduled day.
  const overdueTasks = db
    .prepare(
      `SELECT COUNT(*) AS count FROM COLLECTION_TASK
       WHERE status NOT IN ('COMPLETED', 'MISSED') AND scheduled_date < date('now')
         AND scheduled_date BETWEEN ? AND ?`
    )
    .get(from, to) as { count: number };

  const avgResolutionHours = db
    .prepare(
      `SELECT AVG((julianday(resolved_at) - julianday(created_at)) * 24) AS avg_hours
       FROM WASTE_REPORT WHERE resolved_at IS NOT NULL AND date(resolved_at) BETWEEN ? AND ?`
    )
    .get(from, to) as { avg_hours: number | null };

  const totalKg = (weightByType as { total_kg: number }[]).reduce((sum, w) => sum + w.total_kg, 0);

  res.json({
    totalKg,
    weightByType,
    weightByPoint,
    openReports: openReports.count,
    overdueTasks: overdueTasks.count,
    avgResolutionHours: avgResolutionHours.avg_hours ?? 0,
  });
});

// FR-28: export monthly collection records as CSV (PDF export left as a follow-up).
reportingRouter.get('/export.csv', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const month = (req.query.month as string) ?? new Date().toISOString().slice(0, 7); // YYYY-MM
  if (!MONTH_RE.test(month)) return res.status(400).json({ error: 'month must be in YYYY-MM format' });

  const rows = db
    .prepare(
      `SELECT cr.record_id, p.name AS point_name, b.waste_type, cr.weight_kg, cr.fill_status_after, cr.recorded_at
       FROM COLLECTION_RECORD cr
       JOIN BIN b ON b.bin_id = cr.bin_id
       JOIN RECYCLING_POINT p ON p.point_id = b.point_id
       WHERE strftime('%Y-%m', cr.recorded_at) = ?
       ORDER BY cr.recorded_at`
    )
    .all(month) as Record<string, unknown>[];

  const header = 'record_id,point_name,waste_type,weight_kg,fill_status_after,recorded_at';
  const csv = [header, ...rows.map((r) => Object.values(r).map(csvField).join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="collection-report-${month}.csv"`);
  res.send(csv);
});

// OPT-03: weekly weight trend for the date range, plus the points whose latest weekly weight is more
// than 30% above their own average of the previous 4 weeks (WF4 note 4).
reportingRouter.get('/trends', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const from = (req.query.from as string) ?? '2000-01-01';
  const to = (req.query.to as string) ?? '2100-01-01';
  if (!DATE_RE.test(from) || !DATE_RE.test(to)) {
    return res.status(400).json({ error: 'from and to must be dates in YYYY-MM-DD format' });
  }
  if (from > to) return res.status(400).json({ error: 'from must not be after to' });

  // Per point and week, over all history so the 4-week baseline is not cut off by the range.
  const rows = db
    .prepare(
      `SELECT p.name AS point_name, strftime('%Y-%W', cr.recorded_at) AS week,
              MIN(date(cr.recorded_at)) AS first_day, SUM(cr.weight_kg) AS total_kg
       FROM COLLECTION_RECORD cr
       JOIN BIN b ON b.bin_id = cr.bin_id
       JOIN RECYCLING_POINT p ON p.point_id = b.point_id
       GROUP BY p.point_id, week
       ORDER BY week`
    )
    .all() as { point_name: string; week: string; first_day: string; total_kg: number }[];

  const weekTotals = new Map<string, number>();
  const byPoint = new Map<string, { week: string; first_day: string; total_kg: number }[]>();
  for (const r of rows) {
    if (r.first_day >= from && r.first_day <= to) weekTotals.set(r.week, (weekTotals.get(r.week) ?? 0) + r.total_kg);
    byPoint.set(r.point_name, [...(byPoint.get(r.point_name) ?? []), r]);
  }
  const weeks = [...weekTotals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, total_kg]) => ({ week, total_kg }));

  const latestWeek = weeks.length ? weeks[weeks.length - 1].week : null;
  const flags: { point_name: string; week: string; total_kg: number; average_kg: number; percent: number }[] = [];
  if (latestWeek) {
    for (const [pointName, list] of byPoint) {
      const idx = list.findIndex((w) => w.week === latestWeek);
      if (idx <= 0) continue;
      const prior = list.slice(Math.max(0, idx - 4), idx);
      const average = prior.reduce((sum, w) => sum + w.total_kg, 0) / prior.length;
      if (average > 0 && list[idx].total_kg > average * 1.3) {
        flags.push({
          point_name: pointName,
          week: latestWeek,
          total_kg: list[idx].total_kg,
          average_kg: average,
          percent: Math.round((list[idx].total_kg / average - 1) * 100),
        });
      }
    }
  }

  res.json({ weeks, flags });
});

// FR-29, FR-30: notifications. Optional ?unread=1 returns only unread ones.
reportingRouter.get('/notifications', requireAuth, (req, res) => {
  const unreadOnly = req.query.unread === '1';
  const notifications = db
    .prepare(
      `SELECT * FROM NOTIFICATION WHERE user_id = ? ${unreadOnly ? 'AND is_read = 0' : ''}
       ORDER BY created_at DESC, notification_id DESC`
    )
    .all(req.user!.id);
  res.json(notifications);
});

// Bell badge: cheap unread count for the logged-in user.
reportingRouter.get('/notifications/unread-count', requireAuth, (req, res) => {
  const row = db
    .prepare('SELECT COUNT(*) AS count FROM NOTIFICATION WHERE user_id = ? AND is_read = 0')
    .get(req.user!.id) as { count: number };
  res.json({ count: row.count });
});

// UC-16 A1: mark everything as read. Declared before '/:id/read' for clarity.
reportingRouter.patch('/notifications/read-all', requireAuth, (req, res) => {
  const result = db.prepare('UPDATE NOTIFICATION SET is_read = 1 WHERE user_id = ? AND is_read = 0').run(req.user!.id);
  res.json({ updated: result.changes });
});

reportingRouter.patch('/notifications/:id/read', requireAuth, (req, res) => {
  const result = db
    .prepare('UPDATE NOTIFICATION SET is_read = 1 WHERE notification_id = ? AND user_id = ?')
    .run(req.params.id, req.user!.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Notification not found' });
  res.json({ updated: true });
});

// FR-31: escalate HIGH priority reports with no action for 4 working hours.
// In production this runs as a node-cron job; exposed here for demos/testing.
reportingRouter.post('/escalate', requireAuth, requireRole('OFFICER', 'ADMIN'), (_req, res) => {
  const stale = db
    .prepare(
      `SELECT report_id FROM WASTE_REPORT
       WHERE priority = 'HIGH' AND status IN ('SUBMITTED', 'UNDER_REVIEW')
         AND created_at <= datetime('now', '-4 hours')`
    )
    .all() as { report_id: number }[];

  const officers = db.prepare("SELECT user_id FROM USER WHERE role = 'OFFICER'").all() as { user_id: number }[];
  const alreadyNotified = db.prepare(
    "SELECT 1 FROM NOTIFICATION WHERE user_id = ? AND type = 'escalation' AND link = ?"
  );
  const insertNotification = db.prepare(
    'INSERT INTO NOTIFICATION (user_id, type, message, link) VALUES (?, ?, ?, ?)'
  );

  // One escalation notice per officer per report, so repeated runs do not spam.
  stale.forEach((r) => {
    const link = `/reports/${r.report_id}`;
    officers.forEach((o) => {
      if (alreadyNotified.get(o.user_id, link)) return;
      insertNotification.run(o.user_id, 'escalation', `Report #${r.report_id} (HIGH) has had no action for 4 hours`, link);
    });
  });

  res.json({ escalated: stale.length });
});
