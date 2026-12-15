import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface SessionTokenPayload {
  sub: string;
  sid: string;
  email: string;
  name?: string;
  plan?: 'free' | 'pro' | 'enterprise';
  iat: number;
  exp: number;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

let cachedSecret: string | null = null;

/**
 * Resolves the HMAC signing secret using environment -> local dev secret file -> ephemeral CSPRNG.
 * Never falls back to a hardcoded literal secret.
 */
export function getSessionSecret(): string {
  if (cachedSecret) {
    return cachedSecret;
  }

  const envSecret = process.env.SESSION_SECRET || process.env.JWT_SECRET;
  if (envSecret && envSecret.length >= 32) {
    cachedSecret = envSecret;
    return cachedSecret;
  }

  if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
    throw new Error('SESSION_SECRET environment variable (min 32 chars) is required in production.');
  }

  const secretFile = path.resolve(process.cwd(), '.session_secret');
  try {
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, 'utf-8').trim();
      if (existing.length >= 32) {
        cachedSecret = existing;
        return cachedSecret;
      }
    }
  } catch {
    // Ignore read errors on read-only serverless filesystems
  }

  const generated = crypto.randomBytes(32).toString('hex');
  try {
    if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
      fs.writeFileSync(secretFile, generated, { mode: 0o600 });
    }
  } catch {
    // Read-only filesystem (e.g. serverless)
  }

  console.warn(
    '[security] SESSION_SECRET not set; using ephemeral/instance-local secret. Configure SESSION_SECRET in production.'
  );
  cachedSecret = generated;
  return cachedSecret;
}

/**
 * Hashes a password with scrypt and a unique per-user 16-byte salt.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `${salt}:${derived.toString('hex')}`;
}

/**
 * Verifies a plaintext password against a stored scrypt salt:hash string using constant-time comparison.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expected = Buffer.from(expectedHex, 'hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, expected.length, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });

  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

/**
 * Validates password strength rules (8-128 chars, any characters permitted).
 */
export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string') {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (password.length > 128) {
    return 'Password must not exceed 128 characters.';
  }
  return null;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf-8');
}

/**
 * Issues a hardcoded HS256 JWT with explicit iat and exp claims.
 */
export function signSessionToken(
  userId: string,
  sessionId: string,
  email: string,
  name?: string,
  plan?: 'free' | 'pro' | 'enterprise'
): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + Math.floor(SESSION_TTL_MS / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      sid: sessionId,
      email,
      ...(name ? { name } : {}),
      ...(plan ? { plan } : {}),
      iat: now,
      exp,
    } satisfies SessionTokenPayload)
  );
  const signingInput = `${header}.${payload}`;
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(signingInput)
    .digest('base64url');

  return `${signingInput}.${signature}`;
}

/**
 * Verifies an HS256 JWT. Explicitly rejects 'none' or mismatched algorithms and expired tokens.
 */
export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const segments = token.split('.');
  if (segments.length !== 3) return null;

  const [headerB64, payloadB64, signatureB64] = segments;
  if (!headerB64 || !payloadB64 || !signatureB64) return null;

  try {
    const header = JSON.parse(base64UrlDecode(headerB64)) as { alg?: string; typ?: string };
    // Explicitly enforce HS256 and reject alg='none' or algorithm confusion
    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      return null;
    }

    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(signingInput)
      .digest();
    const providedSig = Buffer.from(signatureB64, 'base64url');

    if (providedSig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(providedSig, expectedSig)) return null;

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as SessionTokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.sid || typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function getSessionTtlMs(): number {
  return SESSION_TTL_MS;
}

export function resetCachedSecretForTests(): void {
  cachedSecret = null;
}
