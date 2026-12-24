// M1 User Management: UC-03 Manage Own Profile, UC-04 Manage User Accounts.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db } from '../../db';
import { requireAuth, requireRole, Role } from '../../middleware/auth';
import { generateToken } from '../../utils/tokens';
import { sendEmail } from '../../utils/mailer';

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

// UC-04: administrator manages all accounts. Search by name or email, filter by role and status, paged.
usersRouter.get('/', requireAuth, requireRole('ADMIN'), (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const role = typeof req.query.role === 'string' ? req.query.role : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (q) {
    where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')");
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    args.push(like, like);
  }
  if (ROLES.includes(role as Role)) {
    where.push('role = ?');
    args.push(role);
  }
  if (STATUSES.includes(status)) {
    where.push('status = ?');
    args.push(status);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM USER ${clause}`).get(...args) as { n: number }).n;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pages, Math.max(1, Number(req.query.page) || 1));
  const users = db
    .prepare(
      `SELECT user_id, name, email, phone, role, status, created_at FROM USER ${clause}
       ORDER BY name COLLATE NOCASE, user_id LIMIT ? OFFSET ?`
    )
    .all(...args, pageSize, (page - 1) * pageSize);
  res.json({ users, total, page, pages, pageSize });
});

// FR-21: officers pick a worker to assign tasks to; expose only id and name.
usersRouter.get('/workers', requireAuth, requireRole('OFFICER', 'ADMIN'), (_req, res) => {
  const workers = db
    .prepare("SELECT user_id, name FROM USER WHERE role = 'WORKER' AND status = 'ACTIVE' ORDER BY name")
    .all();
  res.json(workers);
});

const ROLES: Role[] = ['STUDENT_STAFF', 'WORKER', 'OFFICER', 'ADMIN'];
const STATUSES = ['PENDING', 'ACTIVE', 'LOCKED', 'INACTIVE'];
const STAFF_ROLES: Role[] = ['WORKER', 'OFFICER', 'ADMIN'];
const STAFF_INVITE_DAYS = 7;
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173';

// FR-07: the admin creates worker, officer and admin accounts. No password is chosen here: the new user
// sets one through an emailed link, as in Forgot Password (FR-05).
usersRouter.post('/', requireAuth, requireRole('ADMIN'), (req, res) => {
  const body = (req.body ?? {}) as { name?: unknown; email?: unknown; phone?: unknown; role?: unknown };
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  if (!name || name.length > 100) return res.status(400).json({ error: 'Full name is required (1-100 characters)', field: 'name' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !(email.endsWith('@mmu.edu.my') || email.endsWith('@student.mmu.edu.my'))) {
    return res.status(400).json({ error: 'Use an @mmu.edu.my email address', field: 'email' });
  }
  if (phone && !PHONE_RE.test(phone)) return res.status(400).json({ error: 'Phone number format is invalid', field: 'phone' });
  if (!STAFF_ROLES.includes(body.role as Role)) return res.status(400).json({ error: 'Choose a role', field: 'role' });
  if (db.prepare('SELECT 1 FROM USER WHERE email = ?').get(email)) {
    return res.status(409).json({ error: 'That email is already registered', field: 'email' });
  }

  const { token, hash } = generateToken();
  const expires = new Date(Date.now() + STAFF_INVITE_DAYS * 86_400_000).toISOString();
  // The placeholder password hash can never match a typed password.
  const result = db
    .prepare(
      `INSERT INTO USER (name, email, password_hash, phone, role, status, reset_token_hash, reset_expires_at)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)`
    )
    .run(name, email, `!invite-${crypto.randomBytes(16).toString('hex')}`, phone || null, body.role as string, hash, expires);

  sendEmail(
    email,
    'Your EcoBin MMU account',
    `An administrator created an account for you. Set your password here (valid ${STAFF_INVITE_DAYS} days): ${CLIENT_URL}/reset-password?email=${encodeURIComponent(email)}&token=${token}\nReset token: ${token}`
  );
  res.status(201).json({ userId: result.lastInsertRowid });
});

// FR-07: change a user's role. The role is read from the database on every request, so it applies at once.
usersRouter.patch('/:id/role', requireAuth, requireRole('ADMIN'), (req, res) => {
  const { role } = (req.body ?? {}) as { role?: unknown };
  if (!ROLES.includes(role as Role)) return res.status(400).json({ error: 'Invalid role' });
  const id = Number(req.params.id);
  if (id === req.user!.id) return res.status(409).json({ error: 'You cannot change your own role' });
  const result = db.prepare('UPDATE USER SET role = ? WHERE user_id = ?').run(role as string, id);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found' });
  res.json({ updated: true });
});

// NFR-09: accounts are deactivated, never deleted. Activating also clears a login lockout.
usersRouter.patch('/:id/status', requireAuth, requireRole('ADMIN'), (req, res) => {
  const { status } = (req.body ?? {}) as { status?: unknown };
  if (status !== 'ACTIVE' && status !== 'INACTIVE') return res.status(400).json({ error: 'Status must be ACTIVE or INACTIVE' });
  const id = Number(req.params.id);
  if (id === req.user!.id) return res.status(409).json({ error: 'You cannot deactivate your own account' });
  const target = db.prepare('SELECT status, verify_token_hash FROM USER WHERE user_id = ?').get(id) as
    | { status: string; verify_token_hash: string | null }
    | undefined;
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (status === 'ACTIVE' && target.status === 'PENDING') {
    return res.status(409).json({ error: 'This user has not verified their email yet' });
  }
  db.prepare('UPDATE USER SET status = ?, failed_logins = 0, locked_until = NULL WHERE user_id = ?').run(status, id);
  res.json({ updated: true });
});
