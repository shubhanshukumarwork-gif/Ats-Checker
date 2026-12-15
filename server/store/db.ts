import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  Resume,
  ResumeAnalysis,
  ShowcaseResume,
  User,
} from '../../src/types/index.ts';
import { CURATED_SHOWCASE_RESUMES } from '../../src/data/showcaseResumes.ts';

export interface StoredUser extends User {
  passwordHash: string;
  createdAt: string;
}

export interface StoredSession {
  sid: string;
  userId: string;
  expiresAt: number;
}

export interface StoredResume extends Resume {
  userId: string;
  targetRole?: string;
  extractedSummary?: string;
}

export interface StoredAnalysis extends ResumeAnalysis {
  userId: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  sessions: StoredSession[];
  revokedSessions?: string[];
  resumes: StoredResume[];
  analyses: StoredAnalysis[];
  showcase: ShowcaseResume[];
}

const EMPTY_DB: DatabaseSchema = {
  users: [],
  sessions: [],
  revokedSessions: [],
  resumes: [],
  analyses: [],
  showcase: [...CURATED_SHOWCASE_RESUMES],
};

let memoryDb: DatabaseSchema | null = null;

function resolveDbPath(): string {
  if (process.env.ATS_DB_PATH) {
    return path.resolve(process.env.ATS_DB_PATH);
  }
  if (process.env.VERCEL) {
    return path.join('/tmp', 'ats-checker-db.json');
  }
  return path.resolve(process.cwd(), 'data', 'db.json');
}

function loadDb(): DatabaseSchema {
  if (memoryDb) return memoryDb;

  const dbPath = resolveDbPath();
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      memoryDb = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        revokedSessions: Array.isArray(parsed.revokedSessions) ? parsed.revokedSessions : [],
        resumes: Array.isArray(parsed.resumes) ? parsed.resumes : [],
        analyses: Array.isArray(parsed.analyses) ? parsed.analyses : [],
        showcase:
          Array.isArray(parsed.showcase) && parsed.showcase.length > 0
            ? parsed.showcase
            : [...CURATED_SHOWCASE_RESUMES],
      };
      return memoryDb;
    }
  } catch {
    // Fall back to empty database if file is unreadable
  }

  memoryDb = structuredClone(EMPTY_DB);
  return memoryDb;
}

function persistDb(): void {
  if (!memoryDb || process.env.NODE_ENV === 'test') return;

  const dbPath = resolveDbPath();
  try {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${dbPath}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(memoryDb, null, 2), { mode: 0o600 });
    fs.renameSync(tmpPath, dbPath);
  } catch {
    // Keep operating from memory if disk is read-only
  }
}

export function sanitizeUser(user: StoredUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    plan: user.plan,
  };
}

export const db = {
  findUserByEmail(email: string): StoredUser | undefined {
    const normalized = email.trim().toLowerCase();
    return loadDb().users.find((u) => u.email.toLowerCase() === normalized);
  },

  findUserById(id: string): StoredUser | undefined {
    return loadDb().users.find((u) => u.id === id);
  },

  ensureUserFromToken(input: {
    id: string;
    email: string;
    name?: string;
    plan?: 'free' | 'pro' | 'enterprise';
  }): StoredUser {
    const store = loadDb();
    const existing = store.users.find((u) => u.id === input.id);
    if (existing) return existing;

    const normalizedEmail = (input.email || '').trim().toLowerCase();
    const fallbackName = input.name?.trim() || normalizedEmail.split('@')[0] || 'Candidate';
    const user: StoredUser = {
      id: input.id,
      name: fallbackName,
      email: normalizedEmail,
      plan: input.plan || 'free',
      passwordHash: '',
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    persistDb();
    return user;
  },

  createUser(input: Omit<StoredUser, 'id' | 'createdAt'>): StoredUser {
    const store = loadDb();
    const user: StoredUser = {
      ...input,
      id: crypto.randomUUID(),
      email: input.email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    persistDb();
    return user;
  },

  updateUser(
    id: string,
    patch: Partial<Pick<StoredUser, 'name' | 'email' | 'plan' | 'passwordHash'>>
  ): StoredUser | undefined {
    const store = loadDb();
    const user = store.users.find((u) => u.id === id);
    if (!user) return undefined;
    if (patch.name !== undefined) user.name = patch.name.trim();
    if (patch.email !== undefined) user.email = patch.email.trim().toLowerCase();
    if (patch.plan !== undefined) user.plan = patch.plan;
    if (patch.passwordHash !== undefined) user.passwordHash = patch.passwordHash;
    persistDb();
    return user;
  },

  createSession(userId: string, expiresAt: number): StoredSession {
    const store = loadDb();
    const now = Date.now();
    store.sessions = store.sessions.filter((s) => s.expiresAt > now);
    const session: StoredSession = {
      sid: crypto.randomUUID(),
      userId,
      expiresAt,
    };
    store.sessions.push(session);
    persistDb();
    return session;
  },

  findValidSession(sid: string, userId: string): StoredSession | undefined {
    const now = Date.now();
    return loadDb().sessions.find(
      (s) => s.sid === sid && s.userId === userId && s.expiresAt > now
    );
  },

  invalidateUserSessions(userId: string): void {
    const store = loadDb();
    store.sessions = store.sessions.filter((s) => s.userId !== userId);
    persistDb();
  },

  invalidateSession(sid: string): void {
    const store = loadDb();
    store.sessions = store.sessions.filter((s) => s.sid !== sid);
    const revoked = store.revokedSessions || [];
    if (!revoked.includes(sid)) {
      revoked.push(sid);
      if (revoked.length > 500) {
        revoked.splice(0, revoked.length - 500);
      }
      store.revokedSessions = revoked;
    }
    persistDb();
  },

  isSessionRevoked(sid: string): boolean {
    return Boolean(loadDb().revokedSessions?.includes(sid));
  },

  listResumesForUser(userId: string): Resume[] {
    return loadDb()
      .resumes.filter((r) => r.userId === userId)
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      .map(({ userId: _uid, ...rest }) => rest);
  },

  saveResumeWithAnalysis(resume: StoredResume, analysis: StoredAnalysis): void {
    const store = loadDb();
    store.resumes.unshift(resume);
    store.analyses.unshift(analysis);
    persistDb();
  },

  getResumeForUser(resumeId: string, userId: string): StoredResume | undefined {
    return loadDb().resumes.find((r) => r.id === resumeId && r.userId === userId);
  },

  getAnalysisForUser(resumeId: string, userId: string): ResumeAnalysis | undefined {
    const match = loadDb().analyses.find(
      (a) => a.resumeId === resumeId && a.userId === userId
    );
    if (!match) return undefined;
    const { userId: _uid, ...rest } = match;
    return rest;
  },

  deleteResumeForUser(resumeId: string, userId: string): boolean {
    const store = loadDb();
    const prevLen = store.resumes.length;
    store.resumes = store.resumes.filter(
      (r) => !(r.id === resumeId && r.userId === userId)
    );
    store.analyses = store.analyses.filter(
      (a) => !(a.resumeId === resumeId && a.userId === userId)
    );
    const deleted = store.resumes.length < prevLen;
    if (deleted) persistDb();
    return deleted;
  },

  listShowcase(): ShowcaseResume[] {
    return [...loadDb().showcase].sort((a, b) => b.atsScore - a.atsScore);
  },

  addShowcaseResume(entry: ShowcaseResume): ShowcaseResume {
    const store = loadDb();
    store.showcase = [entry, ...store.showcase.filter((x) => x.id !== entry.id)];
    persistDb();
    return entry;
  },

  resetForTests(): void {
    memoryDb = structuredClone(EMPTY_DB);
  },
};
