import { GoogleGenAI } from '@google/genai';
import type { ResumeAnalysis } from '../../src/types/index.ts';
import { runDeterministicAtsAnalysis } from '../../src/utils/atsEngine.ts';

const GEMINI_TIMEOUT_MS = 4500;

const ATS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    scores: {
      type: 'object',
      properties: {
        overall: { type: 'number' },
        keywordMatch: { type: 'number' },
        formatting: { type: 'number' },
        skills: { type: 'number' },
        experience: { type: 'number' },
        education: { type: 'number' },
      },
      required: ['overall', 'keywordMatch', 'formatting', 'skills', 'experience', 'education'],
    },
    keywords: {
      type: 'object',
      properties: {
        found: { type: 'array', items: { type: 'string' } },
        missing: { type: 'array', items: { type: 'string' } },
        matchPercentage: { type: 'number' },
      },
      required: ['found', 'missing', 'matchPercentage'],
    },
    suggestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['missing_keyword', 'weak_bullet', 'improvement'] },
          category: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['high', 'medium', 'low'] },
        },
        required: ['type', 'category', 'title', 'description', 'priority'],
      },
    },
    weakBulletPoints: { type: 'array', items: { type: 'string' } },
  },
  required: ['summary', 'scores', 'keywords', 'suggestions', 'weakBulletPoints'],
};

interface GeminiAtsPayload {
  summary: string;
  scores: {
    overall: number;
    keywordMatch: number;
    formatting: number;
    skills: number;
    experience: number;
    education: number;
  };
  keywords: {
    found: string[];
    missing: string[];
    matchPercentage: number;
  };
  suggestions: Array<{
    type: 'missing_keyword' | 'weak_bullet' | 'improvement';
    category: string;
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  weakBulletPoints: string[];
}

function clampScore(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Analyzes resume text using Gemini API (gemini-4-hydrogen) when GEMINI_API_KEY is available,
 * falling back cleanly to the deterministic ATS engine if unconfigured or timed out.
 */
export async function analyzeResumeContent(params: {
  resumeId: string;
  fileName: string;
  resumeText: string;
  jobDescription?: string;
  targetRole?: string;
}): Promise<ResumeAnalysis> {
  const baseline = runDeterministicAtsAnalysis(params);
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    return baseline;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const truncatedResume = params.resumeText.slice(0, 14000);
    const truncatedJd = (params.jobDescription || '').trim().slice(0, 4000);

    const prompt = [
      'You are an expert ATS (Applicant Tracking System) analyzer and technical recruiter.',
      'Analyze the provided resume text accurately without inventing skills or facts not in the text.',
      params.targetRole ? `Target Role: ${params.targetRole}` : '',
      truncatedJd ? `Target Job Description:\n${truncatedJd}` : '',
      `Resume Text:\n${truncatedResume}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const interactionPromise = ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ATS_RESPONSE_SCHEMA,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Gemini analysis timeout')), GEMINI_TIMEOUT_MS);
    });

    const response = await Promise.race([interactionPromise, timeoutPromise]);
    const rawJson = response.output_text;
    if (!rawJson) {
      return baseline;
    }

    const parsed = JSON.parse(rawJson) as GeminiAtsPayload;
    if (!parsed?.scores || !parsed?.keywords || !Array.isArray(parsed?.suggestions)) {
      return baseline;
    }

    return {
      ...baseline,
      analysisSource: 'gemini',
      summary: typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : baseline.summary,
      scores: {
        overall: clampScore(parsed.scores.overall, baseline.scores.overall),
        keywordMatch: clampScore(parsed.scores.keywordMatch, baseline.scores.keywordMatch),
        formatting: clampScore(parsed.scores.formatting, baseline.scores.formatting),
        skills: clampScore(parsed.scores.skills, baseline.scores.skills),
        experience: clampScore(parsed.scores.experience, baseline.scores.experience),
        education: clampScore(parsed.scores.education, baseline.scores.education),
      },
      keywords: {
        found: Array.isArray(parsed.keywords.found)
          ? parsed.keywords.found.slice(0, 25).map(String)
          : baseline.keywords.found,
        missing: Array.isArray(parsed.keywords.missing)
          ? parsed.keywords.missing.slice(0, 25).map(String)
          : baseline.keywords.missing,
        matchPercentage: clampScore(
          parsed.keywords.matchPercentage,
          baseline.keywords.matchPercentage
        ),
      },
      suggestions: parsed.suggestions.slice(0, 8).map((s, idx) => ({
        id: String(idx + 1),
        type:
          s.type === 'missing_keyword' || s.type === 'weak_bullet' || s.type === 'improvement'
            ? s.type
            : 'improvement',
        category: String(s.category || 'General'),
        title: String(s.title || 'Suggestion'),
        description: String(s.description || ''),
        priority:
          s.priority === 'high' || s.priority === 'medium' || s.priority === 'low'
            ? s.priority
            : 'medium',
      })),
      weakBulletPoints: Array.isArray(parsed.weakBulletPoints)
        ? parsed.weakBulletPoints.slice(0, 6).map(String)
        : baseline.weakBulletPoints,
    };
  } catch (err) {
    console.warn('[atsAnalyzer] Gemini fallback to deterministic engine:', (err as Error).message);
    return baseline;
  }
}
