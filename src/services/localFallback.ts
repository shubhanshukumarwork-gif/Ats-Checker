import type {
  CompanyTier,
  ExperienceLevel,
  Resume,
  ResumeAnalysis,
  User,
} from '../types';
import {
  generateResumeFixReply,
  runDeterministicAtsAnalysis,
} from '../utils/atsEngine';

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_DOCX_XML_BYTES = 20 * 1024 * 1024;

const SESSION_USER_KEY = 'ats_browser_profile';
const SESSION_RESUMES_KEY = 'ats_browser_resumes';
const SESSION_ANALYSES_KEY = 'ats_browser_analyses';

export interface LocalAnalysisOptions {
  jobDescription?: string;
  targetRole?: string;
  experienceLevel?: ExperienceLevel;
  companyTier?: CompanyTier;
}

function readSessionJson<T>(key: string, fallback: T): T {
  if (typeof sessionStorage === 'undefined') return fallback;
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeSessionJson(key: string, value: unknown): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

async function extractTextInBrowser(file: File): Promise<string> {
  if (file.size === 0) throw new Error('Uploaded file is empty.');
  if (file.size > MAX_BYTES) throw new Error('File exceeds the 5MB upload limit.');

  const lowerName = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();

  if (lowerName.endsWith('.docx')) {
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
      throw new Error('File content does not match a valid DOCX archive.');
    }
    const { default: JSZip } = await import('jszip');
    const zip = await JSZip.loadAsync(buffer);
    if (!zip.files['word/document.xml']) {
      throw new Error('Invalid DOCX file: missing word/document.xml.');
    }
    let totalBytes = 0;
    const parts: string[] = [];
    for (const name of Object.keys(zip.files)) {
      if (name.includes('..') || name.startsWith('/') || name.includes('\\')) {
        throw new Error('Invalid archive entry path inside DOCX.');
      }
      if (/^word\/(document|header\d+|footer\d+)\.xml$/i.test(name)) {
        const xml = await zip.files[name].async('string');
        totalBytes += xml.length;
        if (totalBytes > MAX_DOCX_XML_BYTES) {
          throw new Error('DOCX archive exceeds safe size limit.');
        }
        if (/<!DOCTYPE|<!ENTITY|<xi:include/i.test(xml)) {
          throw new Error('Unsafe XML directives detected in DOCX file.');
        }
        const text = xml
          .replace(/<\/w:p>/g, '\n')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (text) parts.push(text);
      }
    }
    const combined = parts.join('\n').trim();
    if (!combined) throw new Error('Could not extract readable text from DOCX file.');
    return combined;
  }

  if (lowerName.endsWith('.pdf')) {
    const { extractText } = await import('unpdf');
    const result = await extractText(new Uint8Array(buffer), { mergePages: true });
    const text = (Array.isArray(result.text) ? result.text.join('\n') : result.text || '').trim();
    if (!text) {
      throw new Error('Could not extract selectable text from this PDF.');
    }
    return text;
  }

  throw new Error('Only PDF and DOCX files are supported.');
}

export const localFallbackService = {
  getUser(): User | null {
    return readSessionJson<User | null>(SESSION_USER_KEY, null);
  },
  login(email: string): User {
    const user: User = {
      id: 'local-user',
      name: email.split('@')[0] || 'Candidate',
      email,
      plan: 'pro',
    };
    writeSessionJson(SESSION_USER_KEY, user);
    return user;
  },
  signup(name: string, email: string): User {
    const user: User = {
      id: 'local-user',
      name,
      email,
      plan: 'free',
    };
    writeSessionJson(SESSION_USER_KEY, user);
    return user;
  },
  demo(): User {
    const user: User = {
      id: 'local-demo',
      name: 'Demo Candidate',
      email: 'demo@atschecker.app',
      plan: 'pro',
    };
    writeSessionJson(SESSION_USER_KEY, user);

    const existing = this.getResumes();
    if (existing.length === 0) {
      const sampleText = `Shubhanshu Kumar Arya
shubhanshu.kumar.work@gmail.com | +91 7307959612 | github.com/shubhanshukumarwork-gif
SUMMARY
Full-Stack Developer building applications with React, TypeScript, Node.js, Express, MongoDB, and MySQL.
SKILLS
React, TypeScript, JavaScript, Node.js, Express, Tailwind CSS, SQL, MongoDB, Git, Jest
EXPERIENCE
Web Development Intern - Wemizy (Feb 2026 - Apr 2026)
- Developed 5+ Next.js dashboard views and 10+ REST endpoints.
- Resolved 25+ UI and performance defects with Jest coverage.
EDUCATION
B.Tech in Computer Science - KIET Group of Institutions (2023 - 2027)`;
      this.analyzeText(sampleText, 'Sample_FullStack_Resume.pdf', {
        targetRole: 'Full Stack Developer',
        experienceLevel: 'fresher',
        companyTier: 'standard',
      });
    }
    return user;
  },
  logout(): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SESSION_USER_KEY);
      sessionStorage.removeItem(SESSION_RESUMES_KEY);
      sessionStorage.removeItem(SESSION_ANALYSES_KEY);
    }
  },
  updateProfile(patch: Partial<Pick<User, 'name' | 'email' | 'plan'>>): User {
    const current = this.getUser();
    if (!current) throw new Error('Not authenticated.');
    const updated = { ...current, ...patch };
    writeSessionJson(SESSION_USER_KEY, updated);
    return updated;
  },
  getResumes(): Resume[] {
    return readSessionJson<Resume[]>(SESSION_RESUMES_KEY, []);
  },
  async uploadResume(file: File, options?: LocalAnalysisOptions) {
    const text = await extractTextInBrowser(file);
    return this.analyzeText(text, file.name, options);
  },
  analyzeText(
    resumeText: string,
    fileName = 'Pasted_Resume.txt',
    options?: LocalAnalysisOptions
  ): { resume: Resume; analysis: ResumeAnalysis } {
    const id = `local-${Date.now()}`;
    const analysis = runDeterministicAtsAnalysis({
      resumeId: id,
      fileName,
      resumeText,
      jobDescription: options?.jobDescription,
      targetRole: options?.targetRole,
      experienceLevel: options?.experienceLevel,
      companyTier: options?.companyTier,
    });
    const resume: Resume = {
      id,
      fileName,
      uploadDate: analysis.createdAt,
      atsScore: analysis.scores.overall,
      status: 'completed',
      targetRole: analysis.targetRole,
      experienceLevel: analysis.experienceLevel,
      companyTier: analysis.companyTier,
      analysisSource: 'heuristic',
    };
    const resumes = [resume, ...this.getResumes()];
    writeSessionJson(SESSION_RESUMES_KEY, resumes);

    const analyses = readSessionJson<Record<string, ResumeAnalysis>>(SESSION_ANALYSES_KEY, {});
    analyses[id] = analysis;
    writeSessionJson(SESSION_ANALYSES_KEY, analyses);

    return { resume, analysis };
  },
  getAnalysis(id: string): ResumeAnalysis {
    const analyses = readSessionJson<Record<string, ResumeAnalysis>>(SESSION_ANALYSES_KEY, {});
    const found = analyses[id];
    if (!found) throw new Error('Resume analysis not found.');
    return found;
  },
  deleteResume(id: string): void {
    const resumes = this.getResumes().filter((r) => r.id !== id);
    writeSessionJson(SESSION_RESUMES_KEY, resumes);

    const analyses = readSessionJson<Record<string, ResumeAnalysis>>(SESSION_ANALYSES_KEY, {});
    delete analyses[id];
    writeSessionJson(SESSION_ANALYSES_KEY, analyses);
  },
  chat(question: string, analysis?: ResumeAnalysis | null): { reply: string; source: 'assistant' } {
    return {
      reply: generateResumeFixReply({ question, analysis }),
      source: 'assistant',
    };
  },
};
