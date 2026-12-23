// M2 Recycling Point and Bin Management: UC-05 Manage Recycling Points, UC-06 Manage Bins.
import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../../db';
import { requireAuth, requireRole } from '../../middleware/auth';

export const pointsRouter = Router();

// FR-12: all users can view active recycling points and their bins.
// Officers and admins can ask for inactive points too (?all=1); everyone else only sees active ones (FR-09).
pointsRouter.get('/', requireAuth, (req, res) => {
  const staff = req.user!.role === 'OFFICER' || req.user!.role === 'ADMIN';
  const includeInactive = staff && req.query.all === '1';
  const points = db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM BIN b WHERE b.point_id = p.point_id AND b.is_active = 1) AS bin_count
       FROM RECYCLING_POINT p ${includeInactive ? '' : 'WHERE p.is_active = 1'} ORDER BY p.point_id`
    )
    .all();
  res.json(points);
});

pointsRouter.get('/:id/bins', requireAuth, (req, res) => {
  const bins = db
    .prepare('SELECT * FROM BIN WHERE point_id = ? AND is_active = 1 ORDER BY bin_id')
    .all(req.params.id);
  res.json(bins);
});

// FR-09: officer manages recycling points.
interface PointInput {
  name: string;
  building: string;
  area_description: string | null;
  latitude: number;
  longitude: number;
}

// WF12 note 6: name, building and map coordinates are required and checked.
function validatePoint(body: unknown): { error: string } | { value: PointInput } {
  const b = (body ?? {}) as Record<string, unknown>;
  if (typeof b.name !== 'string' || b.name.trim() === '' || b.name.trim().length > 100) {
    return { error: 'Name is required (1-100 characters)' };
  }
  if (typeof b.building !== 'string' || b.building.trim() === '' || b.building.trim().length > 100) {
    return { error: 'Building is required (1-100 characters)' };
  }
  const lat = Number(b.latitude);
  const lng = Number(b.longitude);
  if (b.latitude === null || b.latitude === undefined || b.latitude === '' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { error: 'Latitude is required (between -90 and 90)' };
  }
  if (b.longitude === null || b.longitude === undefined || b.longitude === '' || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    return { error: 'Longitude is required (between -180 and 180)' };
  }
  const area = typeof b.area_description === 'string' && b.area_description.trim() ? b.area_description.trim() : null;
  return { value: { name: b.name.trim(), building: b.building.trim(), area_description: area, latitude: lat, longitude: lng } };
}

pointsRouter.post('/', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const checked = validatePoint(req.body);
  if ('error' in checked) return res.status(400).json({ error: checked.error });
  const { name, building, area_description, latitude, longitude } = checked.value;
  const result = db
    .prepare(
      'INSERT INTO RECYCLING_POINT (name, building, area_description, latitude, longitude) VALUES (?, ?, ?, ?, ?)'
    )
    .run(name, building, area_description, latitude, longitude);
  res.status(201).json({ pointId: result.lastInsertRowid });
});

pointsRouter.put('/:id', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const checked = validatePoint(req.body);
  if ('error' in checked) return res.status(400).json({ error: checked.error });
  const { name, building, area_description, latitude, longitude } = checked.value;
  const result = db
    .prepare(
      'UPDATE RECYCLING_POINT SET name = ?, building = ?, area_description = ?, latitude = ?, longitude = ? WHERE point_id = ?'
    )
    .run(name, building, area_description, latitude, longitude, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Point not found' });
  res.json({ updated: true });
});

// Points are deactivated, not deleted, so existing reports and records stay valid (FR-09).
// A point with active schedules needs ?confirm=1 (WF12 note 6); its schedules are deactivated with it.
pointsRouter.delete('/:id', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const activeSchedules = (
    db.prepare('SELECT COUNT(*) AS c FROM COLLECTION_SCHEDULE WHERE point_id = ? AND is_active = 1').get(req.params.id) as {
      c: number;
    }
  ).c;
  if (activeSchedules > 0 && req.query.confirm !== '1') {
    return res.status(409).json({
      error: `This point has ${activeSchedules} active schedule${activeSchedules === 1 ? '' : 's'}. Confirm to deactivate it and them.`,
      activeSchedules,
    });
  }
  db.transaction(() => {
    db.prepare('UPDATE RECYCLING_POINT SET is_active = 0 WHERE point_id = ?').run(req.params.id);
    db.prepare('UPDATE COLLECTION_SCHEDULE SET is_active = 0 WHERE point_id = ?').run(req.params.id);
  })();
  res.json({ deactivated: true });
});

// FR-10, FR-11: officer manages bins, each with a generated QR code.
pointsRouter.post('/:pointId/bins', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const { waste_type, capacity_litres } = req.body;
  const qrCode = crypto.randomBytes(8).toString('hex');
  const result = db
    .prepare(
      'INSERT INTO BIN (point_id, waste_type, capacity_litres, qr_code) VALUES (?, ?, ?, ?)'
    )
    .run(req.params.pointId, waste_type, capacity_litres ?? 100, qrCode);
  res.status(201).json({ binId: result.lastInsertRowid, qrCode });
});

pointsRouter.put('/bins/:binId', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  const { waste_type, capacity_litres, fill_status } = req.body;
  db.prepare('UPDATE BIN SET waste_type = ?, capacity_litres = ?, fill_status = ? WHERE bin_id = ?').run(
    waste_type,
    capacity_litres,
    fill_status,
    req.params.binId
  );
  res.json({ updated: true });
});

pointsRouter.delete('/bins/:binId', requireAuth, requireRole('OFFICER', 'ADMIN'), (req, res) => {
  db.prepare('UPDATE BIN SET is_active = 0 WHERE bin_id = ?').run(req.params.binId);
  res.json({ deactivated: true });
});

// Resolve a bin by its QR code, used to pre-fill the report form (FR-11).
pointsRouter.get('/bins/qr/:qrCode', requireAuth, (req, res) => {
  const bin = db.prepare('SELECT * FROM BIN WHERE qr_code = ? AND is_active = 1').get(req.params.qrCode);
  if (!bin) return res.status(404).json({ error: 'Bin not found' });
  res.json(bin);
});
