import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { db } from '../db';

// NFR-02: signed tokens expire after 2 hours.
const TOKEN_TTL = '2h';

function resolveJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  const env = process.env.NODE_ENV;
  if (env === 'development' || env === 'test') {
    console.warn('WARNING: JWT_SECRET is not set; using an insecure DEV-ONLY fallback secret.');
    return 'insecure-dev-only-jwt-secret';
  }
  throw new Error('JWT_SECRET environment variable is required (set NODE_ENV=development to use a dev fallback).');
}

const JWT_SECRET = resolveJwtSecret();

export type Role = 'STUDENT_STAFF' | 'WORKER' | 'OFFICER' | 'ADMIN';

export interface AuthPayload {
  id: number;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL, algorithm: 'HS256' });
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }
  let payload: AuthPayload;
  try {
    payload = jwt.verify(header.slice('Bearer '.length), JWT_SECRET, { algorithms: ['HS256'] }) as AuthPayload;
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }
  // Always use the current role/status from the database, not the token claims.
  const user = db.prepare('SELECT user_id, role, status FROM USER WHERE user_id = ?').get(payload.id) as
    | { user_id: number; role: Role; status: string }
    | undefined;
  if (!user) {
    res.status(401).json({ error: 'Account no longer exists' });
    return;
  }
  if (user.status !== 'ACTIVE') {
    res.status(403).json({ error: 'Account is not active' });
    return;
  }
  req.user = { id: user.user_id, role: user.role };
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}
