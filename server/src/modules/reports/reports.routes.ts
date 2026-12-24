// M3 Waste Reporting and Collection Management: UC-07, UC-08, UC-13.
// Also owns OPT-01 (rewards and leaderboard), per the subsystem ownership table.
import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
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

const CATEGORIES = ['FULL_BIN', 'OVERFLOW', 'DAMAGED_BIN', 'CONTAMINATION', 'ILLEGAL_DUMPING', 'OTHER'];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const UPLOAD_DIR = path.join(__dirname, '..', '..', '..', 'uploads');

// NFR-04: JPG or PNG only, at most 5 MB. The file arrives as a data URL; the type is checked from the bytes, not the label.
function savePhoto(dataUrl: string): { path?: string; error?: string } {
  const m = /^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) return { error: 'Photo must be a JPG or PNG image' };
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > MAX_PHOTO_BYTES) return { error: 'Photo must be 5 MB or smaller' };
  const isPng = bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isPng && !isJpg) return { error: 'Photo must be a JPG or PNG image' };
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(12).toString('hex')}.${isPng ? 'png' : 'jpg'}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), bytes);
  return { path: `/uploads/${name}` };
}

// FR-13, FR-18: submit a report, warning on likely duplicates.
reportsRouter.post('/', requireAuth, requireRole('STUDENT_STAFF'), (req, res) => {
  const { point_id, bin_id, category, description, photo, confirmDuplicate } = req.body ?? {};

  // E2: category is required; also validate the rest before anything is stored.
  if (!CATEGORIES.includes(category)) return res.status(400).json({ error: 'Choose a category', field: 'category' });
  const text = typeof description === 'string' ? description.trim() : '';
  if (text.length > 500) return res.status(400).json({ error: 'Description must be 500 characters or fewer', field: 'description' });
  const point = db.prepare('SELECT point_id FROM RECYCLING_POINT WHERE point_id = ? AND is_active = 1').get(point_id);
  if (!point) return res.status(400).json({ error: 'Choose a recycling point', field: 'point_id' });
  if (bin_id) {
    const bin = db.prepare('SELECT 1 FROM BIN WHERE bin_id = ? AND point_id = ? AND is_active = 1').get(bin_id, point_id);
    if (!bin) return res.status(400).json({ error: 'That bin does not belong to the chosen point', field: 'bin_id' });
  }

  if (bin_id && !confirmDuplicate) {
    const existing = db
      .prepare(
        `SELECT report_id, category, created_at FROM WASTE_REPORT
         WHERE bin_id = ? AND category = ?
           AND status IN ('SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED')
           AND created_at >= datetime('now', '-1 day')
         ORDER BY created_at DESC`
      )
      .get(bin_id, category) as { report_id: number; category: string; created_at: string } | undefined;

    if (existing) {
      return res.status(409).json({
        error: 'A similar open report already exists for this bin in the last 24 hours',
        existingReportId: existing.report_id,
        existingCreatedAt: existing.created_at,
        duplicate: true,
      });
    }
  }

  // E1: a bad photo rejects the report with a message; the form keeps the other fields.
  let photoPath: string | null = null;
  if (photo) {
    const saved = savePhoto(String(photo));
    if (saved.error) return res.status(400).json({ error: saved.error, field: 'photo' });
    photoPath = saved.path!;
  }

  const result = db
    .prepare(
      'INSERT INTO WASTE_REPORT (reporter_id, point_id, bin_id, category, description, photo_path) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(req.user!.id, point_id, bin_id ?? null, category, text, photoPath);

  const reportId = Number(result.lastInsertRowid);
  logStatusChange(reportId, null, 'SUBMITTED', req.user!.id);

  const officers = db.prepare("SELECT user_id FROM USER WHERE role = 'OFFICER'").all() as { user_id: number }[];
  officers.forEach((o) => notify(o.user_id, 'new_report', `New report #${reportId} submitted`, `/reports/${reportId}`));

  res.status(201).json({ reportId });
});

// FR-15: reporters view their own reports; officers/admin view all.
reportsRouter.get('/', requireAuth, (req, res) => {
  const { role, id } = req.user!;
  const reports = db
    .prepare(
      `SELECT r.*, p.name AS point_name, b.waste_type AS bin_waste_type,
              (SELECT SUM(points) FROM REWARD_TRANSACTION rt WHERE rt.report_id = r.report_id) AS points_earned
       FROM WASTE_REPORT r
       JOIN RECYCLING_POINT p ON p.point_id = r.point_id
       LEFT JOIN BIN b ON b.bin_id = r.bin_id
       ${role === 'STUDENT_STAFF' ? 'WHERE r.reporter_id = ?' : ''}
       ORDER BY r.created_at DESC, r.report_id DESC`
    )
    .all(...(role === 'STUDENT_STAFF' ? [id] : []));
  res.json(reports);
});

reportsRouter.get('/:id/history', requireAuth, (req, res) => {
  if (req.user!.role === 'STUDENT_STAFF') {
    const own = db.prepare('SELECT 1 FROM WASTE_REPORT WHERE report_id = ? AND reporter_id = ?').get(req.params.id, req.user!.id);
    if (!own) return res.status(404).json({ error: 'Report not found' });
  }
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

// OPT-01: leaderboard, ranked by summing REWARD_TRANSACTION (no stored total). ?period=month|all.
// Only display names are returned, never emails or student IDs.
reportsRouter.get('/leaderboard', requireAuth, (req, res) => {
  const month = req.query.period === 'month';
  const rows = db
    .prepare(
      `SELECT u.user_id, u.name,
              COALESCE(SUM(rt.points), 0) AS total_points,
              COUNT(rt.txn_id) AS reports_resolved
       FROM USER u
       LEFT JOIN REWARD_TRANSACTION rt ON rt.user_id = u.user_id
         ${month ? "AND rt.created_at >= date('now', 'start of month')" : ''}
       WHERE u.role = 'STUDENT_STAFF' AND u.status = 'ACTIVE'
       GROUP BY u.user_id
       HAVING total_points > 0 OR u.user_id = ?
       ORDER BY total_points DESC, u.name`
    )
    .all(req.user!.id) as { user_id: number; name: string; total_points: number; reports_resolved: number }[];

  // Equal points share a rank.
  const ranked = rows.map((r) => ({
    ...r,
    rank: rows.findIndex((x) => x.total_points === r.total_points) + 1,
    is_me: r.user_id === req.user!.id,
  }));
  const me = ranked.find((r) => r.is_me) ?? null;
  const ahead = me ? [...new Set(ranked.filter((r) => r.total_points > me.total_points).map((r) => r.total_points))] : [];
  const nextPoints = ahead.length ? Math.min(...ahead) : null;
  res.json({
    entries: ranked.slice(0, 20).map(({ user_id, ...rest }) => ({ ...rest, user_id: rest.is_me ? user_id : undefined })),
    me: me && {
      rank: me.rank,
      total_points: me.total_points,
      reports_resolved: me.reports_resolved,
      reports_to_next_rank: nextPoints === null ? null : Math.ceil((nextPoints - me.total_points) / REWARD_POINTS_PER_RESOLVED_REPORT),
    },
  });
});

// UC-13: report detail for review, with reporter, point and bin names.
// Declared after /leaderboard so '/:id' does not shadow it.
reportsRouter.get('/:id', requireAuth, (req, res) => {
  const report = db
    .prepare(
      `SELECT r.*, u.name AS reporter_name, p.name AS point_name, b.waste_type AS bin_waste_type,
              (SELECT SUM(points) FROM REWARD_TRANSACTION rt WHERE rt.report_id = r.report_id) AS points_earned
       FROM WASTE_REPORT r
       JOIN USER u ON u.user_id = r.reporter_id
       JOIN RECYCLING_POINT p ON p.point_id = r.point_id
       LEFT JOIN BIN b ON b.bin_id = r.bin_id
       WHERE r.report_id = ?`
    )
    .get(req.params.id);
  // A student can only open their own report.
  if (!report || (req.user!.role === 'STUDENT_STAFF' && (report as { reporter_id: number }).reporter_id !== req.user!.id)) {
    return res.status(404).json({ error: 'Report not found' });
  }
  res.json(report);
});
