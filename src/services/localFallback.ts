import type {
  CompanyTier,
  ExperienceLevel,
  Resume,
  ResumeAnalysis,
  ShowcaseResume,
  User,
} from '../types';
import { CURATED_SHOWCASE_RESUMES } from '../data/showcaseResumes';
import {
  generateResumeFixReply,
  runDeterministicAtsAnalysis,
} from '../utils/atsEngine';

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_DOCX_XML_BYTES = 20 * 1024 * 1024;

const SESSION_USER_KEY = 'ats_browser_profile';
const SESSION_RESUMES_KEY = 'ats_browser_resumes';
const SESSION_ANALYSES_KEY = 'ats_browser_analyses';
const SESSION_SHOWCASE_KEY = 'ats_browser_showcase';
const SESSION_DELETED_IDS_KEY = 'ats_browser_deleted_resumes';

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
      sessionStorage.removeItem(SESSION_DELETED_IDS_KEY);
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
  cacheRemoteResult(resume: Resume, analysis: ResumeAnalysis): void {
    const deleted = new Set(readSessionJson<string[]>(SESSION_DELETED_IDS_KEY, []));
    deleted.delete(resume.id);
    writeSessionJson(SESSION_DELETED_IDS_KEY, Array.from(deleted));

    const existing = this.getResumes().filter((r) => r.id !== resume.id);
    writeSessionJson(SESSION_RESUMES_KEY, [resume, ...existing]);

    const analyses = readSessionJson<Record<string, ResumeAnalysis>>(SESSION_ANALYSES_KEY, {});
    analyses[resume.id] = analysis;
    writeSessionJson(SESSION_ANALYSES_KEY, analyses);
  },
  cacheRemoteAnalysis(analysis: ResumeAnalysis): void {
    const analyses = readSessionJson<Record<string, ResumeAnalysis>>(SESSION_ANALYSES_KEY, {});
    analyses[analysis.resumeId] = analysis;
    writeSessionJson(SESSION_ANALYSES_KEY, analyses);
  },
  mergeRemoteResumes(remoteResumes: Resume[]): Resume[] {
    const deleted = new Set(readSessionJson<string[]>(SESSION_DELETED_IDS_KEY, []));
    const mergedMap = new Map<string, Resume>();
    for (const r of remoteResumes) {
      if (!deleted.has(r.id)) mergedMap.set(r.id, r);
    }
    for (const cached of this.getResumes()) {
      if (!deleted.has(cached.id) && !mergedMap.has(cached.id)) {
        mergedMap.set(cached.id, cached);
      }
    }
    return Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
    );
  },
  getCachedAnalysisOrNull(id: string): ResumeAnalysis | null {
    const analyses = readSessionJson<Record<string, ResumeAnalysis>>(SESSION_ANALYSES_KEY, {});
    return analyses[id] || null;
  },
  getAnalysis(id: string): ResumeAnalysis {
    const found = this.getCachedAnalysisOrNull(id);
    if (!found) throw new Error('Resume analysis not found.');
    return found;
  },
  deleteResume(id: string): void {
    const deleted = new Set(readSessionJson<string[]>(SESSION_DELETED_IDS_KEY, []));
    deleted.add(id);
    writeSessionJson(SESSION_DELETED_IDS_KEY, Array.from(deleted));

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
  getShowcase(): ShowcaseResume[] {
    const custom = readSessionJson<ShowcaseResume[]>(SESSION_SHOWCASE_KEY, []);
    return [...custom, ...CURATED_SHOWCASE_RESUMES].sort((a, b) => b.atsScore - a.atsScore);
  },
  submitShowcase(params: {
    resumeId: string;
    displayName?: string;
    headline?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    analysis?: ResumeAnalysis | null;
  }): ShowcaseResume {
    const analysis = params.analysis || this.getAnalysis(params.resumeId);
    if (analysis.scores.overall < 80) {
      throw new Error('Only resumes scoring 80% or higher can be added to the Top Resumes Showcase.');
    }
    const rawText = analysis.extractedText || analysis.extractedTextSnippet || '';
    const scrubbed = rawText
      .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[email-redacted]')
      .replace(/(\+?\d[\d\s\-()]{7,}\d)/g, '[phone-redacted]');

    const entry: ShowcaseResume = {
      id: `community-${Date.now()}`,
      candidateName: (params.displayName || 'Community Contributor').trim(),
      headline: (params.headline || analysis.targetRole || 'Software Engineer').trim(),
      targetRole: analysis.targetRole || 'Full Stack Developer',
      experienceLevel: analysis.experienceLevel || 'fresher',
      companyTier: analysis.companyTier || 'standard',
      atsScore: analysis.scores.overall,
      templateId: 'jakes-overleaf',
      templateName: "Jake's Resume (Overleaf Classic)",
      sourceLabel: 'Community Opt-In (PII Scrubbed)',
      isRealProfile: true,
      linkedinUrl: params.linkedinUrl?.startsWith('https://') ? params.linkedinUrl : undefined,
      githubUrl: params.githubUrl?.startsWith('https://') ? params.githubUrl : undefined,
      whyItScoredHigh: [
        `Scored ${analysis.scores.overall}% overall ATS score (${analysis.scores.keywordMatch}% keyword match)`,
        analysis.summary || 'Verified ATS structure and measurable bullets',
      ],
      standoutKeywords: analysis.keywords.found.slice(0, 10),
      sampleBullets: scrubbed
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => /^([•\-–—*]|\d+[.)])\s+/.test(l))
        .map((l) => l.replace(/^([•\-–—*]|\d+[.)])\s+/, '').trim())
        .slice(0, 3),
      redactedResumeText: scrubbed.slice(0, 6000),
      createdAt: new Date().toISOString(),
    };
    const existing = readSessionJson<ShowcaseResume[]>(SESSION_SHOWCASE_KEY, []);
    writeSessionJson(SESSION_SHOWCASE_KEY, [entry, ...existing]);
    return entry;
  },
  async importGitHubShowcase(params: {
    username: string;
    targetRole?: string;
    linkedinUrl?: string;
  }): Promise<ShowcaseResume> {
    const cleanUser = params.username.trim();
    if (!/^[a-zA-Z0-9-]{1,39}$/.test(cleanUser)) {
      throw new Error('Enter a valid public GitHub username.');
    }
    const profileRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`);
    if (!profileRes.ok) {
      throw new Error('Public GitHub profile not found.');
    }
    const profile = (await profileRes.json()) as {
      name?: string;
      bio?: string;
      location?: string;
      html_url?: string;
    };
    let readme = '';
    const readmeRes = await fetch(
      `https://raw.githubusercontent.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(cleanUser)}/main/README.md`
    );
    if (readmeRes.ok) {
      readme = (await readmeRes.text()).slice(0, 8000);
    }
    const combined = [
      profile.name || cleanUser,
      profile.location || '',
      profile.html_url || '',
      profile.bio ? `SUMMARY\n${profile.bio}` : '',
      readme ? `PROJECTS\n${readme}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    if (combined.length < 80) {
      throw new Error('Public GitHub profile has insufficient bio/README text to analyze.');
    }
    const analysis = runDeterministicAtsAnalysis({
      resumeId: `gh-${cleanUser}`,
      fileName: `${cleanUser}-github.md`,
      resumeText: combined,
      targetRole: params.targetRole || 'Full Stack Developer',
      experienceLevel: 'fresher',
    });
    if (analysis.scores.overall < 70) {
      throw new Error(`Public profile scored ${analysis.scores.overall}%. Only 70%+ profiles are showcased.`);
    }
    const entry: ShowcaseResume = {
      id: `gh-${cleanUser.toLowerCase()}`,
      candidateName: profile.name || cleanUser,
      headline: profile.bio?.slice(0, 80) || `${params.targetRole || 'Developer'} (Public GitHub)`,
      targetRole: params.targetRole || 'Full Stack Developer',
      experienceLevel: 'fresher',
      companyTier: 'standard',
      atsScore: analysis.scores.overall,
      templateId: 'jakes-overleaf',
      templateName: "Jake's Resume (Overleaf Classic)",
      sourceLabel: 'Public GitHub Profile',
      isRealProfile: true,
      githubUrl: profile.html_url || `https://github.com/${cleanUser}`,
      linkedinUrl: params.linkedinUrl?.startsWith('https://') ? params.linkedinUrl : undefined,
      whyItScoredHigh: [
        `Evaluated public GitHub README at ${analysis.scores.overall}% ATS readiness`,
        `Matched ${analysis.keywords.found.length} target keywords`,
      ],
      standoutKeywords: analysis.keywords.found.slice(0, 10),
      sampleBullets: combined
        .split(/\r?\n/)
        .filter((l) => l.trim().startsWith('-') || l.trim().startsWith('*'))
        .map((l) => l.replace(/^[-*]\s*/, '').trim())
        .slice(0, 3),
      redactedResumeText: combined.slice(0, 6000),
      createdAt: new Date().toISOString(),
    };
    const existing = readSessionJson<ShowcaseResume[]>(SESSION_SHOWCASE_KEY, []);
    writeSessionJson(SESSION_SHOWCASE_KEY, [entry, ...existing.filter((x) => x.id !== entry.id)]);
    return entry;
  },
};
