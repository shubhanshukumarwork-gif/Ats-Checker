import express, { type Request, type Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { requireCsrf } from './middleware/auth.ts';
import { createAuthRouter } from './routes/auth.ts';
import { createResumesRouter } from './routes/resumes.ts';
import { createShowcaseRouter } from './routes/showcase.ts';

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    'https://ats-checker-web.vercel.app',
  ]);
  if (process.env.ALLOWED_ORIGIN) {
    for (const origin of process.env.ALLOWED_ORIGIN.split(',')) {
      const trimmed = origin.trim();
      if (trimmed) origins.add(trimmed);
    }
  }
  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`);
  }
  return origins;
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = getAllowedOrigins();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      frameguard: { action: 'deny' },
      noSniff: true,
    })
  );

  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Restrict HTTP methods to an explicit allow-list
  app.use((req, res, next) => {
    const allowedMethods = new Set(['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']);
    if (!allowedMethods.has(req.method.toUpperCase())) {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }
    next();
  });

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS policy.'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  if (process.env.NODE_ENV !== 'test') {
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many authentication requests. Please try again shortly.' },
    });
    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 180,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Rate limit exceeded. Please slow down.' },
    });
    app.use('/api/auth', authLimiter);
    app.use('/api', apiLimiter);
  }

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', requireCsrf);
  app.use('/api/auth', createAuthRouter());
  app.use('/api/resumes', createResumesRouter());
  app.use('/api/showcase', createShowcaseRouter());

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
