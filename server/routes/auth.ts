import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import {
  getSessionTtlMs,
  hashPassword,
  signSessionToken,
  validatePasswordStrength,
  verifyPassword,
} from '../config/security.ts';
import { db, sanitizeUser } from '../store/db.ts';
import {
  clearSessionCookie,
  getSessionCookieName,
  issueCsrfToken,
  requireAuth,
  setSessionCookie,
} from '../middleware/auth.ts';
import { runDeterministicAtsAnalysis } from '../../src/utils/atsEngine.ts';

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

const SAMPLE_DEMO_RESUME = `Shubhanshu Kumar Arya
Ghaziabad, India | +91 7307959612 | shubhanshu.kumar.work@gmail.com | github.com/shubhanshukumarwork-gif | linkedin.com/in/shubhanshu-kumar-arya

SUMMARY
Computer Science undergraduate building full-stack web applications with React.js, TypeScript, Node.js, Express.js, MongoDB, and MySQL.

TECHNICAL SKILLS
Languages: TypeScript, JavaScript, C++, SQL, HTML5, CSS3
Frontend: React.js, Next.js, Tailwind CSS, Vite, Recharts
Backend: Node.js, Express.js, REST APIs, JWT Authentication, MongoDB, MySQL
Tools: Git, GitHub, Jest, Postman

EXPERIENCE
Web Development Intern | Wemizy | Feb 2026 - Apr 2026
- Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual lookup effort for staff.
- Resolved 25+ UI, integration, and slow-loading defects across core pages, adding Jest unit tests to keep production workflows stable.
- Worked on various sprint tasks and helped team with code reviews.

PROJECTS
ATSChecker - Resume Optimizer
- Built a full-stack analyzer supporting PDF/DOCX uploads, authentication, and structured ATS scoring with React, TypeScript, Express, and Gemini API.

EDUCATION
B.Tech in Computer Science | KIET Group of Institutions | 2023 - May 2027`;

function createAuthenticatedSession(
  req: Request,
  res: Response,
  user: { id: string; email: string; name: string; plan: 'free' | 'pro' | 'enterprise' }
): void {
  const session = db.createSession(user.id, Date.now() + getSessionTtlMs());
  const token = signSessionToken(user.id, session.sid, user.email, user.name, user.plan);
  setSessionCookie(req, res, token);
}

export function createAuthRouter(): Router {
  const router = Router();

  // TODO(security): Add OAuth 2.0 / OIDC login, MFA, and leaked-password checks for enterprise prod deployments.

  router.get('/csrf', (req: Request, res: Response) => {
    const csrfToken = issueCsrfToken(req, res);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ csrfToken });
  });

  router.post('/signup', async (req: Request, res: Response) => {
    try {
      const { name, email, password } = req.body as {
        name?: string;
        email?: string;
        password?: string;
      };

      const trimmedName = typeof name === 'string' ? name.trim() : '';
      const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

      if (trimmedName.length < 2 || trimmedName.length > 80) {
        res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
        return;
      }

      if (!EMAIL_REGEX.test(trimmedEmail)) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }

      const passwordError = validatePasswordStrength(password || '');
      if (passwordError) {
        res.status(400).json({ error: passwordError });
        return;
      }

      if (db.findUserByEmail(trimmedEmail)) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const passwordHash = await hashPassword(password!);
      const user = db.createUser({
        name: trimmedName,
        email: trimmedEmail,
        plan: 'free',
        passwordHash,
      });

      createAuthenticatedSession(req, res, user);
      res.status(201).json({ user: sanitizeUser(user) });
    } catch (err) {
      console.error('[auth/signup] error:', (err as Error).message);
      res.status(500).json({ error: 'Unable to create account right now.' });
    }
  });

  router.post('/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body as { email?: string; password?: string };
      const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

      if (!EMAIL_REGEX.test(normalizedEmail) || typeof password !== 'string' || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = db.findUserByEmail(normalizedEmail);
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      createAuthenticatedSession(req, res, user);
      res.json({ user: sanitizeUser(user) });
    } catch (err) {
      console.error('[auth/login] error:', (err as Error).message);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  router.post('/demo', async (req: Request, res: Response) => {
    try {
      const demoEmail = 'demo@atschecker.app';
      let demoUser = db.findUserByEmail(demoEmail);
      if (!demoUser) {
        const randomPassword = crypto.randomBytes(24).toString('hex');
        const passwordHash = await hashPassword(randomPassword);
        demoUser = db.createUser({
          name: 'Demo Candidate',
          email: demoEmail,
          plan: 'pro',
          passwordHash,
        });
      }

      const existingResumes = db.listResumesForUser(demoUser.id);
      if (existingResumes.length === 0) {
        const resumeId = crypto.randomUUID();
        const analysis = runDeterministicAtsAnalysis({
          resumeId,
          fileName: 'Sample_FullStack_Resume.pdf',
          resumeText: SAMPLE_DEMO_RESUME,
          targetRole: 'Full Stack Developer',
        });
        db.saveResumeWithAnalysis(
          {
            id: resumeId,
            userId: demoUser.id,
            fileName: 'Sample_FullStack_Resume.pdf',
            uploadDate: analysis.createdAt,
            atsScore: analysis.scores.overall,
            status: 'completed',
            targetRole: 'Full Stack Developer',
            analysisSource: analysis.analysisSource,
          },
          { ...analysis, userId: demoUser.id }
        );
      }

      createAuthenticatedSession(req, res, demoUser);
      res.json({ user: sanitizeUser(demoUser) });
    } catch (err) {
      console.error('[auth/demo] error:', (err as Error).message);
      res.status(500).json({ error: 'Unable to start demo session.' });
    }
  });

  router.post('/logout', (req: Request, res: Response) => {
    const cookieHeaderToken = req.cookies?.[getSessionCookieName(req)];
    if (typeof cookieHeaderToken === 'string') {
      // Best-effort session cleanup even if token expired
      try {
        const parts = cookieHeaderToken.split('.');
        if (parts[1]) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8')) as {
            sid?: string;
          };
          if (payload.sid) db.invalidateSession(payload.sid);
        }
      } catch {
        // Ignore malformed cookie on logout
      }
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ user: req.user });
  });

  router.patch('/profile', requireAuth, (req: Request, res: Response) => {
    const { name, email, plan } = req.body as {
      name?: string;
      email?: string;
      plan?: 'free' | 'pro' | 'enterprise';
    };

    const patch: { name?: string; email?: string; plan?: 'free' | 'pro' | 'enterprise' } = {};

    if (name !== undefined) {
      const trimmed = name.trim();
      if (trimmed.length < 2 || trimmed.length > 80) {
        res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
        return;
      }
      patch.name = trimmed;
    }

    if (email !== undefined) {
      const normalized = email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalized)) {
        res.status(400).json({ error: 'Invalid email address.' });
        return;
      }
      const existing = db.findUserByEmail(normalized);
      if (existing && existing.id !== req.user!.id) {
        res.status(409).json({ error: 'Email is already in use by another account.' });
        return;
      }
      patch.email = normalized;
    }

    if (plan !== undefined) {
      if (!['free', 'pro', 'enterprise'].includes(plan)) {
        res.status(400).json({ error: 'Invalid plan selection.' });
        return;
      }
      patch.plan = plan;
    }

    const updated = db.updateUser(req.user!.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (req.sessionId) {
      const refreshedToken = signSessionToken(
        updated.id,
        req.sessionId,
        updated.email,
        updated.name,
        updated.plan
      );
      setSessionCookie(req, res, refreshedToken);
    }

    res.json({ user: sanitizeUser(updated) });
  });

  router.post('/change-password', requireAuth, async (req: Request, res: Response) => {
    try {
      const { currentPassword, newPassword } = req.body as {
        currentPassword?: string;
        newPassword?: string;
      };

      const user = db.findUserById(req.user!.id);
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }

      if (!currentPassword || !(await verifyPassword(currentPassword, user.passwordHash))) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const passwordError = validatePasswordStrength(newPassword || '');
      if (passwordError) {
        res.status(400).json({ error: passwordError });
        return;
      }

      const passwordHash = await hashPassword(newPassword!);
      db.updateUser(user.id, { passwordHash });

      // Invalidate all existing sessions and issue a fresh one
      db.invalidateUserSessions(user.id);
      createAuthenticatedSession(req, res, user);
      res.json({ ok: true });
    } catch (err) {
      console.error('[auth/change-password] error:', (err as Error).message);
      res.status(500).json({ error: 'Unable to update password right now.' });
    }
  });

  router.post('/forgot-password', (req: Request, res: Response) => {
    const { email } = req.body as { email?: string };
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(normalized)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    // Always return a generic message to avoid user enumeration
    res.json({
      ok: true,
      message: 'If an account matches that email, password reset instructions have been queued.',
    });
  });

  return router;
}
