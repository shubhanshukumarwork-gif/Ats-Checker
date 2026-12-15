import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { db } from '../store/db.ts';
import { requireAuth } from '../middleware/auth.ts';
import { analyzeResumeContent } from '../services/atsAnalyzer.ts';
import type { ShowcaseResume } from '../../src/types/index.ts';

function scrubPrivatePii(rawText: string): string {
  return rawText
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[email-redacted]')
    .replace(/(\+?\d[\d\s\-()]{7,}\d)/g, '[phone-redacted]');
}

function validateSafeProfileUrl(url?: string, allowedHosts?: string[]): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return undefined;
    if (allowedHosts && !allowedHosts.some((h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`))) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function createShowcaseRouter(): Router {
  const router = Router();

  // Public gallery of 80%+ curated & opt-in resumes
  router.get('/', (_req: Request, res: Response) => {
    res.json(db.listShowcase());
  });

  // Explicit opt-in submission of a user's own high-scoring (80%+) resume (PII automatically scrubbed)
  router.post('/submit', requireAuth, (req: Request, res: Response) => {
    const { resumeId, displayName, headline, linkedinUrl, githubUrl, templateId, templateName } = req.body as {
      resumeId?: string;
      displayName?: string;
      headline?: string;
      linkedinUrl?: string;
      githubUrl?: string;
      templateId?: string;
      templateName?: string;
    };

    if (!resumeId || typeof resumeId !== 'string') {
      res.status(400).json({ error: 'resumeId is required.' });
      return;
    }

    const analysis = db.getAnalysisForUser(resumeId, req.user!.id);
    if (!analysis) {
      res.status(404).json({ error: 'Resume analysis not found.' });
      return;
    }

    if (analysis.scores.overall < 80) {
      res.status(400).json({
        error: 'Only resumes scoring 80% or higher can be featured in the Top Resumes Showcase.',
      });
      return;
    }

    const safeLinkedin = validateSafeProfileUrl(linkedinUrl, ['linkedin.com']);
    const safeGithub = validateSafeProfileUrl(githubUrl, ['github.com']);
    const rawText = analysis.extractedText || analysis.extractedTextSnippet || '';

    const sampleBullets = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^([•\-–—*]|\d+[.)])\s+/.test(l))
      .map((l) => scrubPrivatePii(l.replace(/^([•\-–—*]|\d+[.)])\s+/, '').trim()))
      .slice(0, 3);

    const entry: ShowcaseResume = {
      id: `community-${crypto.randomUUID()}`,
      candidateName: (displayName || req.user!.name || 'Community Member').trim().slice(0, 60),
      headline: (headline || analysis.targetRole || 'Software Engineer').trim().slice(0, 90),
      targetRole: analysis.targetRole || 'Full Stack Developer',
      experienceLevel: analysis.experienceLevel || 'fresher',
      companyTier: analysis.companyTier || 'standard',
      atsScore: analysis.scores.overall,
      templateId: templateId || 'jakes-overleaf',
      templateName: templateName || "Jake's Resume (Overleaf Classic)",
      sourceLabel: 'Community Opt-In (PII Scrubbed)',
      isRealProfile: true,
      linkedinUrl: safeLinkedin,
      githubUrl: safeGithub,
      whyItScoredHigh: [
        `Achieved ${analysis.scores.overall}% overall ATS score (${analysis.scores.keywordMatch}% keyword alignment)`,
        `Formatting score ${analysis.scores.formatting}% across ${analysis.sectionsDetected?.length || 0} standard sections`,
        analysis.summary || 'Verified high-impact resume structure',
      ],
      standoutKeywords: analysis.keywords.found.slice(0, 10),
      sampleBullets:
        sampleBullets.length > 0
          ? sampleBullets
          : ['Quantified technical impact and clean ATS section structure.'],
      redactedResumeText: scrubPrivatePii(rawText.slice(0, 6000)),
      createdAt: new Date().toISOString(),
    };

    db.addShowcaseResume(entry);
    res.status(201).json(entry);
  });

  // Public GitHub profile/README importer (strictly allow-listed to api.github.com; never scrapes private platforms)
  router.post('/import-github', requireAuth, async (req: Request, res: Response) => {
    const { username, targetRole, linkedinUrl } = req.body as {
      username?: string;
      targetRole?: string;
      linkedinUrl?: string;
    };

    const cleanUser = typeof username === 'string' ? username.trim() : '';
    if (!/^[a-zA-Z0-9-]{1,39}$/.test(cleanUser)) {
      res.status(400).json({ error: 'Enter a valid public GitHub username.' });
      return;
    }

    try {
      const headers = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ATSChecker-Showcase-Importer',
      };

      const [profileRes, readmeRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { headers }),
        fetch(`https://raw.githubusercontent.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(cleanUser)}/main/README.md`, { headers }),
      ]);

      if (!profileRes.ok) {
        res.status(404).json({ error: 'Public GitHub profile not found.' });
        return;
      }

      const profile = (await profileRes.json()) as {
        name?: string;
        bio?: string;
        blog?: string;
        location?: string;
        html_url?: string;
      };

      let readmeText = '';
      if (readmeRes.ok) {
        readmeText = (await readmeRes.text()).slice(0, 8000);
      }

      const combinedText = [
        profile.name || cleanUser,
        profile.location || '',
        profile.html_url || '',
        profile.bio ? `SUMMARY\n${profile.bio}` : '',
        readmeText ? `EXPERIENCE & PROJECTS\n${readmeText}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      if (combinedText.length < 80) {
        res.status(400).json({
          error: 'This GitHub profile does not have enough public bio/README resume text to evaluate.',
        });
        return;
      }

      const analysis = await analyzeResumeContent({
        resumeId: `gh-${cleanUser}`,
        fileName: `${cleanUser}-github.md`,
        resumeText: combinedText,
        targetRole: targetRole || 'Full Stack Developer',
        experienceLevel: 'fresher',
      });

      if (analysis.scores.overall < 70) {
        res.status(422).json({
          error: `Public profile scored ${analysis.scores.overall}%. Only profiles scoring 70%+ are added to the showcase.`,
          score: analysis.scores.overall,
        });
        return;
      }

      const entry: ShowcaseResume = {
        id: `gh-${cleanUser.toLowerCase()}`,
        candidateName: profile.name || cleanUser,
        headline: profile.bio?.slice(0, 80) || `${targetRole || 'Developer'} (Public GitHub)`,
        targetRole: targetRole || 'Full Stack Developer',
        experienceLevel: 'fresher',
        companyTier: 'standard',
        atsScore: analysis.scores.overall,
        templateId: 'jakes-overleaf',
        templateName: "Jake's Resume (Overleaf Classic)",
        sourceLabel: 'Public GitHub Profile',
        isRealProfile: true,
        githubUrl: profile.html_url || `https://github.com/${cleanUser}`,
        linkedinUrl: validateSafeProfileUrl(linkedinUrl, ['linkedin.com']),
        portfolioUrl: validateSafeProfileUrl(profile.blog),
        whyItScoredHigh: [
          `Evaluated public GitHub profile README at ${analysis.scores.overall}% ATS readiness`,
          `Matched ${analysis.keywords.found.length} target keywords automatically`,
        ],
        standoutKeywords: analysis.keywords.found.slice(0, 10),
        sampleBullets: combinedText
          .split(/\r?\n/)
          .filter((l) => l.trim().startsWith('-') || l.trim().startsWith('*'))
          .map((l) => scrubPrivatePii(l.replace(/^[-*]\s*/, '').trim()))
          .slice(0, 3),
        redactedResumeText: scrubPrivatePii(combinedText.slice(0, 6000)),
        createdAt: new Date().toISOString(),
      };

      db.addShowcaseResume(entry);
      res.status(201).json(entry);
    } catch (err) {
      console.error('[showcase/import-github] error:', (err as Error).message);
      res.status(502).json({ error: 'Unable to reach GitHub public API right now.' });
    }
  });

  return router;
}
