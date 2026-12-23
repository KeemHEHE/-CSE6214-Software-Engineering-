// M1 User Management: UC-03 Manage Own Profile, UC-04 Manage User Accounts.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../../db';
import { requireAuth, requireRole, Role } from '../../middleware/auth';

export const usersRouter = Router();

// UC-03: view and edit own profile.
usersRouter.get('/me', requireAuth, (req, res) => {
  const user = db
    .prepare('SELECT user_id, name, email, phone, role, status, email_notify, created_at FROM USER WHERE user_id = ?')
    .get(req.user!.id);
  res.json(user);
});

const MIN_PASSWORD_LENGTH = 8;
const PHONE_RE = /^\+?[0-9][0-9 -]{6,14}$/;

// UC-03 / FR-06: edit own name, phone and notification preference, or change password.
// Everything is validated first so a bad field never leaves the profile half-updated.
usersRouter.patch('/me', requireAuth, async (req, res) => {
  const { name, phone, password, current_password, email_notify } = (req.body ?? {}) as {
    name?: unknown;
    phone?: unknown;
    password?: unknown;
    current_password?: unknown;
    email_notify?: unknown;
  };

  let cleanName: string | undefined;
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '' || name.trim().length > 100) {
      return res.status(400).json({ error: 'Name is required (1-100 characters)' });
    }
    cleanName = name.trim();
  }

  let cleanPhone: string | null | undefined;
  if (phone !== undefined) {
    if (phone === null || phone === '') {
      cleanPhone = null;
    } else if (typeof phone !== 'string' || !PHONE_RE.test(phone.trim())) {
      return res.status(400).json({ error: 'Phone number format is invalid' });
    } else {
      cleanPhone = phone.trim();
    }
  }

  if (email_notify !== undefined && typeof email_notify !== 'boolean') {
    return res.status(400).json({ error: 'email_notify must be true or false' });
  }

  let newHash: string | undefined;
  if (password !== undefined && password !== '') {
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters` });
    }
    if (typeof current_password !== 'string' || current_password === '') {
      return res.status(400).json({ error: 'Current password is required to set a new password' });
    }
    const row = db.prepare('SELECT password_hash FROM USER WHERE user_id = ?').get(req.user!.id) as
      | { password_hash: string }
      | undefined;
    if (!row || !(await bcrypt.compare(current_password, row.password_hash))) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    newHash = await bcrypt.hash(password, 10);
  }

  db.transaction(() => {
    const id = req.user!.id;
    if (cleanName !== undefined) db.prepare('UPDATE USER SET name = ? WHERE user_id = ?').run(cleanName, id);
    if (cleanPhone !== undefined) db.prepare('UPDATE USER SET phone = ? WHERE user_id = ?').run(cleanPhone, id);
    if (email_notify !== undefined)
      db.prepare('UPDATE USER SET email_notify = ? WHERE user_id = ?').run(email_notify ? 1 : 0, id);
    if (newHash) db.prepare('UPDATE USER SET password_hash = ? WHERE user_id = ?').run(newHash, id);
  })();

  res.json({ updated: true });
});

// UC-04: administrator manages all accounts.
usersRouter.get('/', requireAuth, requireRole('ADMIN'), (_req, res) => {
  const users = db
    .prepare('SELECT user_id, name, email, phone, role, status, created_at FROM USER ORDER BY user_id')
    .all();
  res.json(users);
});

// FR-21: officers pick a worker to assign tasks to; expose only id and name.
usersRouter.get('/workers', requireAuth, requireRole('OFFICER', 'ADMIN'), (_req, res) => {
  const workers = db
    .prepare("SELECT user_id, name FROM USER WHERE role = 'WORKER' AND status = 'ACTIVE' ORDER BY name")
    .all();
  res.json(workers);
});

usersRouter.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, email, phone, password, role } = req.body as {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: Role;
  };

  const passwordHash = await bcrypt.hash(password, 10);
  const result = db
    .prepare(
      "INSERT INTO USER (name, email, password_hash, phone, role, status) VALUES (?, ?, ?, ?, ?, 'ACTIVE')"
    )
    .run(name, email, passwordHash, phone ?? null, role);

  res.status(201).json({ userId: result.lastInsertRowid });
});

usersRouter.patch('/:id/role', requireAuth, requireRole('ADMIN'), (req, res) => {
  const { role } = req.body as { role: Role };
  db.prepare('UPDATE USER SET role = ? WHERE user_id = ?').run(role, req.params.id);
  res.json({ updated: true });
});

usersRouter.patch('/:id/status', requireAuth, requireRole('ADMIN'), (req, res) => {
  const { status } = req.body as { status: 'ACTIVE' | 'INACTIVE' };
  db.prepare('UPDATE USER SET status = ? WHERE user_id = ?').run(status, req.params.id);
  res.json({ updated: true });
});
