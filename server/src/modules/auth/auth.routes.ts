// M1 User Management: UC-01 Log In, UC-02 Register Account.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../../db';
import { signToken, Role } from '../../middleware/auth';
import { generateToken, hashToken } from '../../utils/tokens';
import { sendEmail } from '../../utils/mailer';

export const authRouter = Router();

const MMU_EMAIL_DOMAINS = ['@mmu.edu.my', '@student.mmu.edu.my'];
const LOGIN_ATTEMPT_LIMIT = 5;
const LOCKOUT_MINUTES = 15;
const RESET_VALID_MINUTES = 30;

interface UserRow {
  user_id: number;
  password_hash: string;
  role: Role;
  status: string;
  failed_logins: number;
  locked_until: string | null;
}

// FR-01, FR-02: register with MMU email; account stays PENDING until verified.
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173';
const PHONE_RE = /^\+?[0-9][0-9 -]{6,14}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;

authRouter.post('/register', async (req, res) => {
  const body = (req.body ?? {}) as { name?: unknown; email?: unknown; phone?: unknown; password?: unknown };
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  if (name.length > 100) return res.status(400).json({ error: 'Name must be 100 characters or fewer', field: 'name' });
  if (!EMAIL_RE.test(email) || !MMU_EMAIL_DOMAINS.some((domain) => email.endsWith(domain))) {
    // FR-01: nothing is saved for a non-MMU address.
    return res
      .status(400)
      .json({ error: 'Use your @mmu.edu.my or @student.mmu.edu.my email address', field: 'email' });
  }
  if (phone && !PHONE_RE.test(phone)) return res.status(400).json({ error: 'Phone number format is invalid', field: 'phone' });
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`, field: 'password' });
  }

  const existing = db.prepare('SELECT user_id FROM USER WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'That email is already registered. Try logging in instead.', field: 'email' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const { token, hash } = generateToken();

  const result = db
    .prepare(
      `INSERT INTO USER (name, email, password_hash, phone, role, status, verify_token_hash)
       VALUES (?, ?, ?, ?, 'STUDENT_STAFF', 'PENDING', ?)`
    )
    .run(name, email, passwordHash, phone || null, hash);

  sendEmail(
    email,
    'Verify your EcoBin MMU account',
    `Open this link to verify your account: ${CLIENT_URL}/verify?email=${encodeURIComponent(email)}&token=${token}\nVerification token: ${token}`
  );
  res.status(201).json({ userId: result.lastInsertRowid, message: 'We emailed a verification link to your MMU address.' });
});

// FR-02: verify account with the emailed token.
authRouter.post('/verify', (req, res) => {
  const body = (req.body ?? {}) as { email?: unknown; token?: unknown };
  if (typeof body.email !== 'string' || typeof body.token !== 'string') {
    return res.status(400).json({ error: 'Invalid or expired verification token' });
  }
  const email = body.email.trim().toLowerCase();
  const hash = hashToken(body.token.trim());

  const user = db
    .prepare("SELECT user_id FROM USER WHERE email = ? AND verify_token_hash = ? AND status = 'PENDING'")
    .get(email, hash) as { user_id: number } | undefined;

  if (!user) return res.status(400).json({ error: 'Invalid or expired verification token' });

  db.prepare("UPDATE USER SET status = 'ACTIVE', verify_token_hash = NULL WHERE user_id = ?").run(user.user_id);
  res.json({ verified: true });
});

// FR-03, FR-04: login with 5-strike lockout. The message counts down the tries left.
authRouter.post('/login', async (req, res) => {
  const { email: rawEmail, password } = (req.body ?? {}) as { email?: unknown; password?: unknown };
  if (typeof rawEmail !== 'string' || typeof password !== 'string' || !rawEmail || !password) {
    return res.status(400).json({ error: 'Enter your email and password' });
  }
  const email = rawEmail.trim().toLowerCase();

  const user = db
    .prepare('SELECT user_id, password_hash, role, status, failed_logins, locked_until FROM USER WHERE email = ?')
    .get(email) as UserRow | undefined;

  if (!user) return res.status(401).json({ error: 'Wrong email or password.' });

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const mins = Math.max(1, Math.ceil((new Date(user.locked_until).getTime() - Date.now()) / 60_000));
    return res.status(423).json({ error: `Too many wrong attempts. This account is locked for ${mins} more minute${mins === 1 ? '' : 's'}.` });
  }
  if (user.status === 'PENDING') return res.status(403).json({ error: 'Account not yet verified. Open the link we emailed you.' });
  if (user.status === 'INACTIVE') return res.status(403).json({ error: 'This account has been deactivated. Contact the administrator.' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    // A lock that has run out starts counting again from zero.
    const previous = user.locked_until ? 0 : user.failed_logins;
    const failedLogins = previous + 1;
    const locking = failedLogins >= LOGIN_ATTEMPT_LIMIT;
    const lockedUntil = locking ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString() : null;
    db.prepare('UPDATE USER SET failed_logins = ?, locked_until = ?, status = ? WHERE user_id = ?').run(
      locking ? 0 : failedLogins,
      lockedUntil,
      locking ? 'LOCKED' : user.status,
      user.user_id
    );
    if (locking) {
      return res.status(401).json({ error: `Wrong email or password. The account is now locked for ${LOCKOUT_MINUTES} minutes.` });
    }
    const left = LOGIN_ATTEMPT_LIMIT - failedLogins;
    return res.status(401).json({
      error: `Wrong email or password. ${left} ${left === 1 ? 'try' : 'tries'} left before the account is locked for ${LOCKOUT_MINUTES} minutes.`,
    });
  }

  db.prepare(
    "UPDATE USER SET failed_logins = 0, locked_until = NULL, status = 'ACTIVE' WHERE user_id = ?"
  ).run(user.user_id);

  const token = signToken({ id: user.user_id, role: user.role });
  res.json({ token });
});

// FR-05: request a password reset link (valid 30 minutes).
authRouter.post('/request-reset', (req, res) => {
  const { email } = (req.body ?? {}) as { email?: unknown };
  if (typeof email !== 'string' || email.trim() === '') {
    return res.status(400).json({ error: 'email is required' });
  }
  const user = db.prepare('SELECT user_id FROM USER WHERE email = ?').get(email.trim().toLowerCase()) as
    | { user_id: number }
    | undefined;

  // Always respond 200 so this endpoint can't be used to enumerate registered emails.
  if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

  const { token, hash } = generateToken();
  const expiresAt = new Date(Date.now() + RESET_VALID_MINUTES * 60_000).toISOString();
  db.prepare('UPDATE USER SET reset_token_hash = ?, reset_expires_at = ? WHERE user_id = ?').run(
    hash,
    expiresAt,
    user.user_id
  );

  sendEmail(
    email,
    'Reset your EcoBin MMU password',
    `Open this link to set a new password (valid 30 minutes): ${CLIENT_URL}/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}&token=${token}\nReset token: ${token}`
  );
  res.json({ message: 'If that email exists, a reset link has been sent.' });
});

authRouter.post('/reset-password', async (req, res) => {
  const { email, token, newPassword } = (req.body ?? {}) as { email?: unknown; token?: unknown; newPassword?: unknown };
  if (typeof email !== 'string' || typeof token !== 'string' || email === '' || token === '') {
    return res.status(400).json({ error: 'email and token are required' });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  const hash = hashToken(token);

  const user = db
    .prepare('SELECT user_id, reset_expires_at FROM USER WHERE email = ? AND reset_token_hash = ?')
    .get(email.trim().toLowerCase(), hash) as { user_id: number; reset_expires_at: string } | undefined;

  if (!user || new Date(user.reset_expires_at) < new Date()) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  db.prepare(
    'UPDATE USER SET password_hash = ?, reset_token_hash = NULL, reset_expires_at = NULL WHERE user_id = ?'
  ).run(passwordHash, user.user_id);

  res.json({ reset: true });
});
