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

export interface ResumeAnalysis {
  id: string;
  resumeId: string;
  fileName?: string;
  targetRole?: string;
  analysisSource?: 'gemini' | 'heuristic';
  summary?: string;
  wordCount?: number;
  sectionsDetected?: string[];
  scores: ATSScore;
  keywords: KeywordAnalysis;
  suggestions: Suggestion[];
  weakBulletPoints: string[];
  createdAt: string;
}
