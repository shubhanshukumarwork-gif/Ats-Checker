export type ExperienceLevel = 'fresher' | 'mid' | 'senior';
export type CompanyTier = 'standard' | 'faang';

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro' | 'enterprise';
}

export interface Resume {
  id: string;
  fileName: string;
  uploadDate: string;
  atsScore: number;
  status: 'processing' | 'completed' | 'failed';
  fileUrl?: string;
  targetRole?: string;
  experienceLevel?: ExperienceLevel;
  companyTier?: CompanyTier;
  analysisSource?: 'gemini' | 'heuristic';
}

export interface ATSScore {
  overall: number;
  keywordMatch: number;
  formatting: number;
  skills: number;
  experience: number;
  education: number;
}

export interface Suggestion {
  id: string;
  type: 'missing_keyword' | 'weak_bullet' | 'improvement';
  category: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export interface KeywordAnalysis {
  found: string[];
  missing: string[];
  matchPercentage: number;
}

export interface PassCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export interface PassVerdict {
  status: 'strong_pass' | 'borderline' | 'needs_revision';
  label: string;
  threshold: number;
  willPass: boolean;
  summary: string;
  checklist: PassCheckItem[];
}

export interface ResumeAnalysis {
  id: string;
  resumeId: string;
  fileName?: string;
  targetRole?: string;
  experienceLevel?: ExperienceLevel;
  companyTier?: CompanyTier;
  analysisSource?: 'gemini' | 'heuristic';
  summary?: string;
  wordCount?: number;
  sectionsDetected?: string[];
  extractedText?: string;
  extractedTextSnippet?: string;
  scores: ATSScore;
  keywords: KeywordAnalysis;
  suggestions: Suggestion[];
  weakBulletPoints: string[];
  passVerdict?: PassVerdict;
  createdAt: string;
}

export interface ShowcaseResume {
  id: string;
  candidateName: string;
  headline: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
  companyTier: CompanyTier;
  atsScore: number;
  templateId?: string;
  templateName?: string;
  sourceLabel: string;
  isRealProfile?: boolean;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  whyItScoredHigh: string[];
  standoutKeywords: string[];
  sampleBullets: string[];
  redactedResumeText: string;
  createdAt: string;
}
