// M3 Waste Reporting and Collection Management: UC-07, UC-08, UC-13.
// Also owns OPT-01 (rewards and leaderboard), per the subsystem ownership table.
import { Router } from 'express';
import { db } from '../../db';
import { requireAuth, requireRole } from '../../middleware/auth';

export const reportsRouter = Router();

const REWARD_POINTS_PER_RESOLVED_REPORT = 10;

function logStatusChange(reportId: number, oldStatus: string | null, newStatus: string, changedBy: number) {
  db.prepare(
    'INSERT INTO STATUS_LOG (report_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)'
  ).run(reportId, oldStatus, newStatus, changedBy);
}

function notify(userId: number, type: string, message: string, link?: string) {
  db.prepare('INSERT INTO NOTIFICATION (user_id, type, message, link) VALUES (?, ?, ?, ?)').run(
    userId,
    type,
    message,
    link ?? null
  );
}

const RESOLVABLE_STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

function parseId(raw: unknown): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// FR-16, FR-25, FR-29, OPT-01: single place that resolves a report. Runs in one
// transaction: status update, STATUS_LOG, reporter notification, reward points.
// Returns false when the report is missing or not in a resolvable status.
export const resolveReport = db.transaction((reportId: number, changedBy: number): boolean => {
  const report = db
    .prepare('SELECT reporter_id, status FROM WASTE_REPORT WHERE report_id = ?')
    .get(reportId) as { reporter_id: number; status: string } | undefined;
  if (!report || !RESOLVABLE_STATUSES.includes(report.status)) return false;

  db.prepare("UPDATE WASTE_REPORT SET status = 'RESOLVED', resolved_at = datetime('now') WHERE report_id = ?").run(
    reportId
  );
  logStatusChange(reportId, report.status, 'RESOLVED', changedBy);
  notify(report.reporter_id, 'report_resolved', `Your report #${reportId} was resolved`);

  // One award per report (REWARD_TRANSACTION.report_id is UNIQUE).
  db.prepare(
    'INSERT OR IGNORE INTO REWARD_TRANSACTION (user_id, report_id, points, reason) VALUES (?, ?, ?, ?)'
  ).run(report.reporter_id, reportId, REWARD_POINTS_PER_RESOLVED_REPORT, 'Report resolved');
  return true;
});

// FR-13, FR-18: submit a report, warning on likely duplicates.
reportsRouter.post('/', requireAuth, requireRole('STUDENT_STAFF'), (req, res) => {
  const { point_id, bin_id, category, description, photo_path, confirmDuplicate } = req.body;

  if (bin_id && !confirmDuplicate) {
    const existing = db
      .prepare(
        `SELECT report_id FROM WASTE_REPORT
         WHERE bin_id = ? AND category = ?
           AND status IN ('SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED')
           AND created_at >= datetime('now', '-1 day')`
      )
      .get(bin_id, category) as { report_id: number } | undefined;

    if (existing) {
      return res.status(409).json({
        error: 'A similar open report already exists for this bin in the last 24 hours',
        existingReportId: existing.report_id,
      });
    }
  }

  const result = db
    .prepare(
      'INSERT INTO WASTE_REPORT (reporter_id, point_id, bin_id, category, description, photo_path) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(req.user!.id, point_id, bin_id ?? null, category, description, photo_path ?? null);

  const reportId = Number(result.lastInsertRowid);
  logStatusChange(reportId, null, 'SUBMITTED', req.user!.id);

  const officers = db.prepare("SELECT user_id FROM USER WHERE role = 'OFFICER'").all() as { user_id: number }[];
  officers.forEach((o) => notify(o.user_id, 'new_report', `New report #${reportId} submitted`, `/reports/${reportId}`));

  res.status(201).json({ reportId });
});

// FR-15: reporters view their own reports; officers/admin view all.
reportsRouter.get('/', requireAuth, (req, res) => {
  const { role, id } = req.user!;
  const reports =
    role === 'STUDENT_STAFF'
      ? db.prepare('SELECT * FROM WASTE_REPORT WHERE reporter_id = ? ORDER BY created_at DESC').all(id)
      : db.prepare('SELECT * FROM WASTE_REPORT ORDER BY created_at DESC').all();
  res.json(reports);
});

reportsRouter.get('/:id/history', requireAuth, (req, res) => {
  const history = db
    .prepare(
      `SELECT l.*, u.name AS changed_by_name
       FROM STATUS_LOG l
       LEFT JOIN USER u ON u.user_id = l.changed_by
       WHERE l.report_id = ?
       ORDER BY l.changed_at, l.log_id`
    )
    .all(req.params.id);
  res.json(history);
});

// FR-16: officer reviews and resolves/rejects/marks duplicate/sets priority.
reportsRouter.patch('/:id/priority', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid report id' });
  const { priority } = (req.body ?? {}) as { priority?: string };
  if (typeof priority !== 'string' || !PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: 'priority must be one of LOW, MEDIUM, HIGH' });
  }

  const report = db.prepare('SELECT status FROM WASTE_REPORT WHERE report_id = ?').get(id) as
    | { status: string }
    | undefined;
  if (!report) return res.status(404).json({ error: 'Report not found' });
  if (report.status !== 'SUBMITTED') {
    return res.status(409).json({ error: `Priority can only be set on a SUBMITTED report (current: ${report.status})` });
  }

  db.transaction(() => {
    db.prepare("UPDATE WASTE_REPORT SET priority = ?, status = 'UNDER_REVIEW' WHERE report_id = ?").run(priority, id);
    logStatusChange(id, 'SUBMITTED', 'UNDER_REVIEW', req.user!.id);
  })();
  res.json({ updated: true });
});

// FR-21: officer turns a report into an unassigned collection task (UC-13).
reportsRouter.post('/:id/convert-to-task', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid report id' });
  const { scheduled_date, priority } = (req.body ?? {}) as { scheduled_date?: unknown; priority?: unknown };

  let date = new Date().toISOString().slice(0, 10);
  if (scheduled_date !== undefined) {
    if (
      typeof scheduled_date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(scheduled_date) ||
      Number.isNaN(new Date(scheduled_date).getTime())
    ) {
      return res.status(400).json({ error: 'scheduled_date must be a valid YYYY-MM-DD date' });
    }
    date = scheduled_date;
  }
  if (priority !== undefined && (typeof priority !== 'string' || !PRIORITIES.includes(priority))) {
    return res.status(400).json({ error: 'priority must be one of LOW, MEDIUM, HIGH' });
  }

  const report = db
    .prepare('SELECT point_id, priority, status FROM WASTE_REPORT WHERE report_id = ?')
    .get(id) as { point_id: number; priority: string; status: string } | undefined;
  if (!report) return res.status(404).json({ error: 'Report not found' });
  if (report.status !== 'SUBMITTED' && report.status !== 'UNDER_REVIEW') {
    return res.status(409).json({ error: `Cannot convert a report in status ${report.status}` });
  }
  if (db.prepare('SELECT 1 FROM COLLECTION_TASK WHERE report_id = ?').get(id)) {
    return res.status(409).json({ error: 'A task already exists for this report' });
  }

  const taskId = db.transaction(() => {
    const result = db
      .prepare('INSERT INTO COLLECTION_TASK (point_id, report_id, scheduled_date, priority) VALUES (?, ?, ?, ?)')
      .run(report.point_id, id, date, (priority as string | undefined) ?? report.priority);
    const newTaskId = Number(result.lastInsertRowid);
    db.prepare(
      "INSERT INTO STATUS_LOG (task_id, old_status, new_status, changed_by) VALUES (?, NULL, 'UNASSIGNED', ?)"
    ).run(newTaskId, req.user!.id);
    if (report.status === 'SUBMITTED') {
      db.prepare("UPDATE WASTE_REPORT SET status = 'UNDER_REVIEW' WHERE report_id = ?").run(id);
      logStatusChange(id, 'SUBMITTED', 'UNDER_REVIEW', req.user!.id);
    }
    return newTaskId;
  })();

  res.status(201).json({ taskId });
});

reportsRouter.patch('/:id/resolve', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid report id' });
  const report = db.prepare('SELECT status FROM WASTE_REPORT WHERE report_id = ?').get(id) as
    | { status: string }
    | undefined;
  if (!report) return res.status(404).json({ error: 'Report not found' });
  if (!resolveReport(id, req.user!.id)) {
    return res.status(409).json({ error: `Cannot resolve a report in status ${report.status}` });
  }
  res.json({ resolved: true });
});

reportsRouter.patch('/:id/reject', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const { reason } = req.body as { reason?: string };
  const report = db.prepare('SELECT reporter_id, status FROM WASTE_REPORT WHERE report_id = ?').get(req.params.id) as
    | { reporter_id: number; status: string }
    | undefined;
  if (!report) return res.status(404).json({ error: 'Report not found' });

  db.prepare('UPDATE WASTE_REPORT SET status = ? WHERE report_id = ?').run('REJECTED', req.params.id);
  logStatusChange(Number(req.params.id), report.status, 'REJECTED', req.user!.id);
  notify(report.reporter_id, 'report_rejected', `Your report #${req.params.id} was rejected${reason ? `: ${reason}` : ''}`);
  res.json({ rejected: true });
});

// FR-17: reports are never deleted, only closed as a duplicate.
reportsRouter.patch('/:id/mark-duplicate', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const { duplicateOfId } = req.body as { duplicateOfId: number };
  const report = db.prepare('SELECT status FROM WASTE_REPORT WHERE report_id = ?').get(req.params.id) as
    | { status: string }
    | undefined;
  if (!report) return res.status(404).json({ error: 'Report not found' });

  db.prepare('UPDATE WASTE_REPORT SET status = ?, duplicate_of_id = ? WHERE report_id = ?').run(
    'DUPLICATE',
    duplicateOfId,
    req.params.id
  );
  logStatusChange(Number(req.params.id), report.status, 'DUPLICATE', req.user!.id);
  res.json({ markedDuplicate: true });
});

// OPT-01: leaderboard of reward points by reporter.
reportsRouter.get('/leaderboard', requireAuth, (_req, res) => {
  const leaderboard = db
    .prepare(
      `SELECT u.user_id, u.name, COALESCE(SUM(rt.points), 0) AS total_points
       FROM USER u
       LEFT JOIN REWARD_TRANSACTION rt ON rt.user_id = u.user_id
       WHERE u.role = 'STUDENT_STAFF'
       GROUP BY u.user_id
       ORDER BY total_points DESC
       LIMIT 20`
    )
    .all();
  res.json(leaderboard);
});

// UC-13: report detail for review, with reporter, point and bin names.
// Declared after /leaderboard so '/:id' does not shadow it.
reportsRouter.get('/:id', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const report = db
    .prepare(
      `SELECT r.*, u.name AS reporter_name, p.name AS point_name, b.waste_type AS bin_waste_type
       FROM WASTE_REPORT r
       JOIN USER u ON u.user_id = r.reporter_id
       JOIN RECYCLING_POINT p ON p.point_id = r.point_id
       LEFT JOIN BIN b ON b.bin_id = r.bin_id
       WHERE r.report_id = ?`
    )
    .get(req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
});
