// M4 Collection Scheduling and Assignment: UC-09 to UC-12.
// Also owns OPT-04 (route optimisation), per the subsystem ownership table.
import { Router, Request, Response } from 'express';
import { db } from '../../db';
import { requireAuth, requireRole } from '../../middleware/auth';
import { resolveReport } from '../reports/reports.routes';

export const schedulingRouter = Router();

const DAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

function notify(userId: number, type: string, message: string, link?: string) {
  db.prepare('INSERT INTO NOTIFICATION (user_id, type, message, link) VALUES (?, ?, ?, ?)').run(
    userId,
    type,
    message,
    link ?? null
  );
}

function notifyOfficers(type: string, message: string, link?: string) {
  const officers = db.prepare("SELECT user_id FROM USER WHERE role = 'OFFICER' AND status = 'ACTIVE'").all() as {
    user_id: number;
  }[];
  officers.forEach((o) => notify(o.user_id, type, message, link));
}

// FR-19: officer manages recurring collection schedules (UC-09).
const WASTE_TYPES = ['PAPER', 'PLASTIC', 'METAL', 'GLASS', 'EWASTE', 'GENERAL'];
const SCHEDULE_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_NAME: Record<string, string> = {
  MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu', FRI: 'Fri', SAT: 'Sat',
};
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

interface ScheduleInput {
  point_id: number;
  waste_type: string;
  time_slot: string;
  days: string[];
}

// Validates a schedule (E1 no day, E2 duplicate, E3 inactive point or no bin of that type).
// Returns an error message, or the cleaned input.
function validateSchedule(body: unknown, ignoreScheduleId?: number): { error: string } | { value: ScheduleInput } {
  const b = (body ?? {}) as Record<string, unknown>;
  const pointId = Number(b.point_id);
  const wasteType = b.waste_type;
  const timeSlot = b.time_slot;
  const days = b.days;

  if (!Number.isInteger(pointId) || pointId <= 0) return { error: 'Recycling point is required' };
  if (typeof wasteType !== 'string' || !WASTE_TYPES.includes(wasteType)) return { error: 'Waste type is required' };
  if (typeof timeSlot !== 'string' || !TIME_RE.test(timeSlot)) return { error: 'Time slot must be a time such as 11:00' };
  if (!Array.isArray(days) || days.length === 0) return { error: 'Select at least one collection day' };
  const uniqueDays = [...new Set(days)];
  if (!uniqueDays.every((d) => typeof d === 'string' && SCHEDULE_DAYS.includes(d))) {
    return { error: 'Days must be between Monday and Saturday' };
  }

  const point = db.prepare('SELECT name, is_active FROM RECYCLING_POINT WHERE point_id = ?').get(pointId) as
    | { name: string; is_active: number }
    | undefined;
  if (!point || !point.is_active) return { error: 'Only active recycling points can be scheduled' };
  const hasBin = db
    .prepare('SELECT 1 FROM BIN WHERE point_id = ? AND waste_type = ? AND is_active = 1')
    .get(pointId, wasteType);
  if (!hasBin) return { error: `${point.name} has no active ${wasteType.toLowerCase()} bin` };

  const duplicate = db
    .prepare(
      `SELECT sd.day_of_week FROM COLLECTION_SCHEDULE s
       JOIN SCHEDULE_DAY sd ON sd.schedule_id = s.schedule_id
       WHERE s.is_active = 1 AND s.point_id = ? AND s.waste_type = ? AND s.time_slot = ?
         AND s.schedule_id != ? AND sd.day_of_week IN (${uniqueDays.map(() => '?').join(',')})
       LIMIT 1`
    )
    .get(pointId, wasteType, timeSlot, ignoreScheduleId ?? 0, ...uniqueDays) as { day_of_week: string } | undefined;
  if (duplicate) {
    const waste = wasteType.charAt(0) + wasteType.slice(1).toLowerCase();
    return {
      error: `A schedule for ${point.name} · ${waste} on ${DAY_NAME[duplicate.day_of_week]} ${timeSlot} already exists.`,
    };
  }

  return { value: { point_id: pointId, waste_type: wasteType, time_slot: timeSlot, days: uniqueDays as string[] } };
}

schedulingRouter.post('/schedules', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const checked = validateSchedule(req.body);
  if ('error' in checked) return res.status(checked.error.startsWith('A schedule') ? 409 : 400).json({ error: checked.error });
  const { point_id, waste_type, time_slot, days } = checked.value;

  const scheduleId = db.transaction(() => {
    const result = db
      .prepare('INSERT INTO COLLECTION_SCHEDULE (point_id, created_by, waste_type, time_slot) VALUES (?, ?, ?, ?)')
      .run(point_id, req.user!.id, waste_type, time_slot);
    const id = Number(result.lastInsertRowid);
    const insertDay = db.prepare('INSERT INTO SCHEDULE_DAY (schedule_id, day_of_week) VALUES (?, ?)');
    days.forEach((day) => insertDay.run(id, day));
    return id;
  })();

  res.status(201).json({ scheduleId });
});

// A1: edits only affect tasks that have not been generated yet; existing tasks are kept.
schedulingRouter.put('/schedules/:id', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT 1 FROM COLLECTION_SCHEDULE WHERE schedule_id = ?').get(id)) {
    return res.status(404).json({ error: 'Schedule not found' });
  }
  const checked = validateSchedule(req.body, id);
  if ('error' in checked) return res.status(checked.error.startsWith('A schedule') ? 409 : 400).json({ error: checked.error });
  const { point_id, waste_type, time_slot, days } = checked.value;

  db.transaction(() => {
    db.prepare('UPDATE COLLECTION_SCHEDULE SET point_id = ?, waste_type = ?, time_slot = ? WHERE schedule_id = ?').run(
      point_id,
      waste_type,
      time_slot,
      id
    );
    db.prepare('DELETE FROM SCHEDULE_DAY WHERE schedule_id = ?').run(id);
    const insertDay = db.prepare('INSERT INTO SCHEDULE_DAY (schedule_id, day_of_week) VALUES (?, ?)');
    days.forEach((day) => insertDay.run(id, day));
  })();
  res.json({ updated: true });
});

// All schedules, active and inactive, with the point name and days in week order.
schedulingRouter.get('/schedules', requireAuth, (_req, res) => {
  const schedules = db
    .prepare(
      `SELECT s.*, p.name AS point_name, p.building,
              (SELECT GROUP_CONCAT(day_of_week) FROM
                 (SELECT day_of_week FROM SCHEDULE_DAY WHERE schedule_id = s.schedule_id
                  ORDER BY CASE day_of_week WHEN 'MON' THEN 1 WHEN 'TUE' THEN 2 WHEN 'WED' THEN 3
                                            WHEN 'THU' THEN 4 WHEN 'FRI' THEN 5 ELSE 6 END)) AS days
       FROM COLLECTION_SCHEDULE s
       JOIN RECYCLING_POINT p ON p.point_id = s.point_id
       ORDER BY p.name, s.time_slot`
    )
    .all();
  res.json(schedules);
});

// Schedules are deactivated, not deleted (A2); existing tasks and records stay.
schedulingRouter.delete('/schedules/:id', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  db.prepare('UPDATE COLLECTION_SCHEDULE SET is_active = 0 WHERE schedule_id = ?').run(req.params.id);
  res.json({ deactivated: true });
});

schedulingRouter.patch('/schedules/:id/activate', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const schedule = db
    .prepare(
      `SELECT s.schedule_id, p.is_active AS point_active FROM COLLECTION_SCHEDULE s
       JOIN RECYCLING_POINT p ON p.point_id = s.point_id WHERE s.schedule_id = ?`
    )
    .get(req.params.id) as { point_active: number } | undefined;
  if (!schedule) return res.status(404).json({ error: 'Schedule not found' });
  if (!schedule.point_active) return res.status(409).json({ error: 'The recycling point is inactive' });
  db.prepare('UPDATE COLLECTION_SCHEDULE SET is_active = 1 WHERE schedule_id = ?').run(req.params.id);
  res.json({ activated: true });
});

// FR-20: generate today's collection tasks from active schedules.
// In production this runs as a node-cron job at 06:00; exposed here as an
// endpoint so it can be triggered on demand for demos and testing.
schedulingRouter.post('/tasks/generate', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const date = (req.body.date as string) ?? new Date().toISOString().slice(0, 10);
  const dayCode = DAY_CODES[new Date(date).getDay()];

  const dueSchedules = db
    .prepare(
      `SELECT s.schedule_id, s.point_id, s.waste_type
       FROM COLLECTION_SCHEDULE s
       JOIN SCHEDULE_DAY sd ON sd.schedule_id = s.schedule_id
       WHERE s.is_active = 1 AND sd.day_of_week = ?
         AND NOT EXISTS (
           SELECT 1 FROM COLLECTION_TASK t WHERE t.schedule_id = s.schedule_id AND t.scheduled_date = ?
         )`
    )
    .all(dayCode, date) as { schedule_id: number; point_id: number; waste_type: string | null }[];

  const insertTask = db.prepare(
    'INSERT INTO COLLECTION_TASK (point_id, schedule_id, waste_type, scheduled_date) VALUES (?, ?, ?, ?)'
  );
  const created = dueSchedules.map((s) => insertTask.run(s.point_id, s.schedule_id, s.waste_type, date).lastInsertRowid);

  if (created.length > 0) {
    const scheduleCount = (db.prepare('SELECT COUNT(*) AS c FROM COLLECTION_SCHEDULE WHERE is_active = 1').get() as { c: number }).c;
    notifyOfficers(
      'tasks_generated',
      `${created.length} collection task${created.length === 1 ? '' : 's'} generated for ${date} (from ${scheduleCount} active schedule${scheduleCount === 1 ? '' : 's'})`,
      '/tasks'
    );
  }
  res.json({ generated: created.length, date });
});

// FR-21: officer assigns unassigned tasks (including report-triggered ones) to a worker.
// Reassigning is allowed only before the task starts; both workers are notified (UC-10 A1, E1).
schedulingRouter.patch('/tasks/:id/assign', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const taskId = Number(req.params.id);
  const workerId = Number((req.body ?? {}).worker_id);
  if (!Number.isInteger(taskId) || taskId <= 0) return res.status(400).json({ error: 'Invalid task id' });
  if (!Number.isInteger(workerId) || workerId <= 0) return res.status(400).json({ error: 'worker_id is required' });

  const task = db
    .prepare('SELECT status, report_id, worker_id FROM COLLECTION_TASK WHERE task_id = ?')
    .get(taskId) as { status: string; report_id: number | null; worker_id: number | null } | undefined;
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.status === 'IN_PROGRESS' || task.status === 'COMPLETED') {
    return res.status(409).json({ error: 'Cannot reassign a task that has already started' });
  }

  // E2: only active workers can be assigned work.
  const worker = db.prepare("SELECT 1 FROM USER WHERE user_id = ? AND role = 'WORKER' AND status = 'ACTIVE'").get(workerId);
  if (!worker) return res.status(400).json({ error: 'Choose an active collection worker' });

  db.transaction(() => {
    db.prepare("UPDATE COLLECTION_TASK SET worker_id = ?, status = 'ASSIGNED' WHERE task_id = ?").run(workerId, taskId);
    if (task.status !== 'ASSIGNED') logTaskStatus(taskId, task.status, 'ASSIGNED', req.user!.id);
    if (task.report_id) {
      db.prepare("UPDATE WASTE_REPORT SET status = 'ASSIGNED' WHERE report_id = ? AND status IN ('SUBMITTED', 'UNDER_REVIEW')").run(
        task.report_id
      );
    }
  })();

  notify(workerId, 'task_assigned', `You have been assigned task T-${taskId}`, '/worker');
  if (task.worker_id && task.worker_id !== workerId) {
    notify(task.worker_id, 'task_reassigned', `Task T-${taskId} was reassigned to another worker`, '/worker');
  }
  res.json({ assigned: true });
});

// FR-22: worker views assigned tasks, soonest and highest priority first.
schedulingRouter.get('/tasks', requireAuth, (req, res) => {
  const { role, id } = req.user!;
  const priorityOrder = "CASE t.priority WHEN 'HIGH' THEN 0 WHEN 'MEDIUM' THEN 1 ELSE 2 END";
  const base = `SELECT t.*, p.name AS point_name, s.time_slot, w.name AS worker_name
       FROM COLLECTION_TASK t
       JOIN RECYCLING_POINT p ON p.point_id = t.point_id
       LEFT JOIN COLLECTION_SCHEDULE s ON s.schedule_id = t.schedule_id
       LEFT JOIN USER w ON w.user_id = t.worker_id`;
  const order = `ORDER BY t.scheduled_date, ${priorityOrder}, s.time_slot`;
  const tasks =
    role === 'WORKER'
      ? db.prepare(`${base} WHERE t.worker_id = ? ${order}`).all(id)
      : db.prepare(`${base} ${order}`).all();
  res.json(tasks);
});

interface TaskRow {
  task_id: number;
  point_id: number;
  report_id: number | null;
  worker_id: number | null;
  status: string;
  scheduled_date: string;
}

const FILL_STATUSES = ['EMPTY', 'HALF', 'FULL', 'OVERFLOWING', 'DAMAGED'];

function logTaskStatus(taskId: number, oldStatus: string, newStatus: string, changedBy: number) {
  db.prepare('INSERT INTO STATUS_LOG (task_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)').run(
    taskId,
    oldStatus,
    newStatus,
    changedBy
  );
}

// Loads the task and checks existence (404), ownership (403) and allowed prior status (409).
// Returns the task, or null after sending the error response.
function loadWorkerTask(
  req: Request,
  res: Response,
  allowedStatuses: string[]
): TaskRow | null {
  const taskId = Number(req.params.id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    res.status(400).json({ error: 'Invalid task id' });
    return null;
  }
  const task = db
    .prepare('SELECT task_id, point_id, report_id, worker_id, status, scheduled_date FROM COLLECTION_TASK WHERE task_id = ?')
    .get(taskId) as TaskRow | undefined;
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return null;
  }
  if (task.worker_id !== req.user!.id) {
    res.status(403).json({ error: 'This task is not assigned to you' });
    return null;
  }
  if (!allowedStatuses.includes(task.status)) {
    res.status(409).json({ error: `Task is ${task.status}; expected ${allowedStatuses.join(' or ')}` });
    return null;
  }
  return task;
}

schedulingRouter.patch('/tasks/:id/start', requireAuth, requireRole('WORKER'), (req, res) => {
  const task = loadWorkerTask(req, res, ['ASSIGNED']);
  if (!task) return;
  db.transaction(() => {
    db.prepare("UPDATE COLLECTION_TASK SET status = 'IN_PROGRESS', started_at = datetime('now') WHERE task_id = ?").run(
      task.task_id
    );
    logTaskStatus(task.task_id, task.status, 'IN_PROGRESS', req.user!.id);
  })();
  res.json({ started: true });
});

function workerName(userId: number): string {
  const row = db.prepare('SELECT name FROM USER WHERE user_id = ?').get(userId) as { name: string } | undefined;
  return row?.name ?? 'a worker';
}

// UC-12 A2: a missed task goes back to the officer's unassigned list for the next day.
schedulingRouter.patch('/tasks/:id/miss', requireAuth, requireRole('WORKER'), (req, res) => {
  const { remarks } = (req.body ?? {}) as { remarks?: unknown };
  if (typeof remarks !== 'string' || remarks.trim() === '' || remarks.length > 500) {
    return res.status(400).json({ error: 'remarks is required (1-500 characters)' });
  }
  const task = loadWorkerTask(req, res, ['ASSIGNED', 'IN_PROGRESS']);
  if (!task) return;

  db.transaction(() => {
    db.prepare(
      `UPDATE COLLECTION_TASK
       SET status = 'UNASSIGNED', worker_id = NULL, started_at = NULL, remarks = ?,
           scheduled_date = date(scheduled_date, '+1 day')
       WHERE task_id = ?`
    ).run(remarks.trim(), task.task_id);
    logTaskStatus(task.task_id, task.status, 'MISSED', req.user!.id);
    logTaskStatus(task.task_id, 'MISSED', 'UNASSIGNED', req.user!.id);
  })();
  notifyOfficers(
    'task_missed',
    `Task T-${task.task_id} marked Missed by ${workerName(req.user!.id)}. Reason: ${remarks.trim()}`,
    '/tasks'
  );
  res.json({ missed: true });
});

// FR-23, FR-24, FR-25: complete a task, recording weight per bin and updating
// fill status in a single transaction; auto-resolves a linked report.
schedulingRouter.post('/tasks/:id/complete', requireAuth, requireRole('WORKER'), (req, res) => {
  const { records, remarks } = (req.body ?? {}) as { records?: unknown; remarks?: unknown };
  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: 'records must be a non-empty array' });
  }
  if (remarks !== undefined && remarks !== null && (typeof remarks !== 'string' || remarks.length > 500)) {
    return res.status(400).json({ error: 'remarks must be a string of at most 500 characters' });
  }
  const task = loadWorkerTask(req, res, ['IN_PROGRESS']);
  if (!task) return;

  const findBin = db.prepare('SELECT point_id, is_active FROM BIN WHERE bin_id = ?');
  const seen = new Set<number>();
  const clean: { bin_id: number; weight_kg: number; fill_status_after: string }[] = [];
  for (const r of records as Record<string, unknown>[]) {
    const binId = Number(r?.bin_id);
    const weight = r?.weight_kg;
    if (!Number.isInteger(binId) || binId <= 0 || seen.has(binId)) {
      return res.status(400).json({ error: 'Each record needs a unique integer bin_id' });
    }
    seen.add(binId);
    const bin = findBin.get(binId) as { point_id: number; is_active: number } | undefined;
    if (!bin || bin.point_id !== task.point_id || !bin.is_active) {
      return res.status(400).json({ error: `Bin ${binId} is not an active bin at this task's point` });
    }
    // UC-12 E1: weight must be between 0 and 500 kg.
    if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0 || weight > 500) {
      return res.status(400).json({ error: 'weight_kg must be a number between 0 and 500' });
    }
    if (typeof r.fill_status_after !== 'string' || !FILL_STATUSES.includes(r.fill_status_after)) {
      return res.status(400).json({ error: `fill_status_after must be one of ${FILL_STATUSES.join(', ')}` });
    }
    clean.push({ bin_id: binId, weight_kg: weight, fill_status_after: r.fill_status_after });
  }

  const damagedReportIds: number[] = [];
  db.transaction(() => {
    const insertRecord = db.prepare(
      'INSERT INTO COLLECTION_RECORD (task_id, bin_id, weight_kg, fill_status_after) VALUES (?, ?, ?, ?)'
    );
    const updateBin = db.prepare("UPDATE BIN SET fill_status = ?, last_emptied_at = datetime('now') WHERE bin_id = ?");
    for (const r of clean) {
      insertRecord.run(task.task_id, r.bin_id, r.weight_kg, r.fill_status_after);
      updateBin.run(r.fill_status_after, r.bin_id);
    }
    db.prepare(
      "UPDATE COLLECTION_TASK SET status = 'COMPLETED', completed_at = datetime('now'), remarks = ? WHERE task_id = ?"
    ).run(typeof remarks === 'string' && remarks.trim() ? remarks.trim() : null, task.task_id);
    logTaskStatus(task.task_id, task.status, 'COMPLETED', req.user!.id);
    if (task.report_id) resolveReport(task.report_id, req.user!.id);

    // UC-12 A1: a bin left Damaged raises a High priority report for the officers.
    for (const r of clean.filter((c) => c.fill_status_after === 'DAMAGED')) {
      const result = db
        .prepare(
          `INSERT INTO WASTE_REPORT (reporter_id, point_id, bin_id, category, description, priority)
           VALUES (?, ?, ?, 'DAMAGED_BIN', ?, 'HIGH')`
        )
        .run(req.user!.id, task.point_id, r.bin_id, `Bin found damaged by the worker during collection (task T-${task.task_id}).`);
      const newReportId = Number(result.lastInsertRowid);
      db.prepare(
        "INSERT INTO STATUS_LOG (report_id, old_status, new_status, changed_by) VALUES (?, NULL, 'SUBMITTED', ?)"
      ).run(newReportId, req.user!.id);
      damagedReportIds.push(newReportId);
    }
  })();

  notifyOfficers(
    'task_completed',
    `Task T-${task.task_id} completed by ${workerName(req.user!.id)}${task.report_id ? `. Report #${task.report_id} set to Resolved automatically` : ''}`,
    task.report_id ? `/reports/${task.report_id}` : '/tasks'
  );
  damagedReportIds.forEach((id) =>
    notifyOfficers('new_report', `High priority report #${id}: bin found damaged during collection`, `/reports/${id}`)
  );
  res.json({ completed: true });
});

// OPT-04: suggested visiting order for a worker's tasks today, using a simple
// nearest-neighbour walk from a fixed facilities-office origin.
const FACILITIES_OFFICE = { lat: 2.9279, lng: 101.6412 };

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

schedulingRouter.get('/tasks/suggested-order', requireAuth, requireRole('WORKER'), (req, res) => {
  const date = (req.query.date as string) ?? new Date().toISOString().slice(0, 10);

  const tasks = db
    .prepare(
      `SELECT t.task_id, t.priority, p.name AS point_name, p.latitude, p.longitude
       FROM COLLECTION_TASK t
       JOIN RECYCLING_POINT p ON p.point_id = t.point_id
       WHERE t.worker_id = ? AND t.scheduled_date = ? AND t.status IN ('ASSIGNED', 'IN_PROGRESS')`
    )
    .all(req.user!.id, date) as {
    task_id: number;
    priority: string;
    point_name: string;
    latitude: number | null;
    longitude: number | null;
  }[];

  const remaining = tasks.filter((t) => t.latitude != null && t.longitude != null);
  const ordered: typeof tasks = [];
  let current = FACILITIES_OFFICE;

  while (remaining.length > 0) {
    remaining.sort(
      (a, b) =>
        haversineKm(current, { lat: a.latitude!, lng: a.longitude! }) -
        haversineKm(current, { lat: b.latitude!, lng: b.longitude! })
    );
    const next = remaining.shift()!;
    ordered.push(next);
    current = { lat: next.latitude!, lng: next.longitude! };
  }

  res.json(ordered);
});
