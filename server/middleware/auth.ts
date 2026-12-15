import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getSessionTtlMs, verifySessionToken } from '../config/security.ts';
import { db, sanitizeUser } from '../store/db.ts';
import type { User } from '../../src/types/index.ts';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      sessionId?: string;
    }
  }
}

export function isHttpsRuntime(req?: Request): boolean {
  if (process.env.VERCEL) return true;
  return req?.secure === true || req?.headers['x-forwarded-proto'] === 'https';
}

export function getSessionCookieName(req?: Request): string {
  return isHttpsRuntime(req) ? '__Host-ats_session' : 'ats_session';
}

export function getCsrfCookieName(req?: Request): string {
  return isHttpsRuntime(req) ? '__Host-ats_csrf' : 'ats_csrf';
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const secure = isHttpsRuntime(req);
  res.cookie(getSessionCookieName(req), token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: getSessionTtlMs(),
  });
}

export function clearSessionCookie(req: Request, res: Response): void {
  const secure = isHttpsRuntime(req);
  res.clearCookie(getSessionCookieName(req), {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
  });
}

export function issueCsrfToken(req: Request, res: Response): string {
  const cookieName = getCsrfCookieName(req);
  const existing = req.cookies?.[cookieName] as string | undefined;
  const token = existing && existing.length >= 32 ? existing : crypto.randomBytes(32).toString('hex');
  res.cookie(cookieName, token, {
    httpOnly: false,
    secure: isHttpsRuntime(req),
    sameSite: 'lax',
    path: '/',
    maxAge: getSessionTtlMs(),
  });
  return token;
}

/**
 * Double-submit cookie CSRF protection for all mutating API requests.
 */
export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[getCsrfCookieName(req)] as string | undefined;
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken) {
    res.status(403).json({ error: 'Missing CSRF token.' });
    return;
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(403).json({ error: 'Invalid CSRF token.' });
    return;
  }

  next();
}

/**
 * Authenticates requests using the signed HttpOnly session cookie and active session table.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[getSessionCookieName(req)] as string | undefined;
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }

  if (db.isSessionRevoked(payload.sid)) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: 'Session has been invalidated.' });
    return;
  }

  let user = db.findUserById(payload.sub);

  if (!process.env.VERCEL) {
    const activeSession = db.findValidSession(payload.sid, payload.sub);
    if (!activeSession) {
      clearSessionCookie(req, res);
      res.status(401).json({ error: 'Session has been invalidated.' });
      return;
    }
    if (!user) {
      clearSessionCookie(req, res);
      res.status(401).json({ error: 'User account not found.' });
      return;
    }
  } else if (!user) {
    // Rehydrate ephemeral serverless container state from the HMAC-verified session token
    user = db.ensureUserFromToken({
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      plan: payload.plan,
    });
  }

  req.user = sanitizeUser(user);
  req.sessionId = payload.sid;
  next();
}
