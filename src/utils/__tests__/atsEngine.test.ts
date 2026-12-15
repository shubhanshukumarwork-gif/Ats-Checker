import { describe, it, expect } from 'vitest';
import { generateResumeFixReply, runDeterministicAtsAnalysis } from '../atsEngine.ts';
import {
  DEFAULT_RESUME_DRAFT,
  TOP_10_RESUME_TEMPLATES,
  applyAutoFixesToDraft,
  parseResumeTextToDraft,
  resumeDraftToPlainText,
} from '../../data/resumeTemplates.ts';
import { CURATED_SHOWCASE_RESUMES } from '../../data/showcaseResumes.ts';
import {
  escapeLatex,
  extractPlainTextFromLatex,
  generateLatexFromDraft,
} from '../latexGenerator.ts';

describe('runDeterministicAtsAnalysis & templates', () => {
  it('scores a strong targeted resume higher than a sparse resume', () => {
    const strong = runDeterministicAtsAnalysis({
      resumeId: 'r-strong',
      fileName: 'strong.pdf',
      targetRole: 'Full Stack Developer',
      experienceLevel: 'fresher',
      companyTier: 'standard',
      jobDescription: 'React TypeScript Node.js Express Docker AWS REST API SQL',
      resumeText: `Jane Doe | jane@example.com | +1 555-123-4567 | github.com/jane
SUMMARY
Full Stack Engineer building web applications.
TECHNICAL SKILLS
React, TypeScript, Node.js, Express, REST API, SQL, Docker, AWS, Git
PROJECTS
- Architected 12 REST API endpoints cutting p95 latency by 42%.
- Shipped TypeScript React dashboard used by 15,000+ monthly active users.
EDUCATION
B.S. in Computer Science, 2025`,
    });

    const sparse = runDeterministicAtsAnalysis({
      resumeId: 'r-sparse',
      fileName: 'sparse.pdf',
      targetRole: 'Full Stack Developer',
      experienceLevel: 'fresher',
      companyTier: 'standard',
      jobDescription: 'React TypeScript Node.js Express Docker AWS REST API SQL',
      resumeText: `John
- Responsible for general office tasks
- Worked on things`,
    });

    expect(strong.scores.overall).toBeGreaterThan(sparse.scores.overall);
    expect(strong.passVerdict?.threshold).toBe(70);
    expect(strong.keywords.found).toContain('React');
    expect(strong.keywords.found).toContain('AWS');
    expect(sparse.weakBulletPoints.length).toBeGreaterThan(0);
    expect(sparse.passVerdict?.willPass).toBe(false);
  });

  it('calibrates FAANG tier with 80% threshold and generates XYZ fix coaching', () => {
    const faang = runDeterministicAtsAnalysis({
      resumeId: 'r-faang',
      fileName: 'faang.pdf',
      targetRole: 'Full Stack Developer',
      experienceLevel: 'mid',
      companyTier: 'faang',
      resumeText: `Alex Rivera | alex@example.com | +1 555-999-8888
SUMMARY
Software Engineer
EXPERIENCE
- Worked on React frontend features
EDUCATION
B.S. Computer Science 2022`,
    });

    expect(faang.passVerdict?.threshold).toBe(80);
    expect(faang.keywords.missing.length).toBeGreaterThan(0);

    const bulletFix = generateResumeFixReply({
      question: 'Rewrite my weak bullets using XYZ formula',
      analysis: faang,
    });
    expect(bulletFix).toContain('Worked on React frontend features');

    expect(TOP_10_RESUME_TEMPLATES).toHaveLength(10);
    const uniqueIds = new Set(TOP_10_RESUME_TEMPLATES.map((t) => t.id));
    expect(uniqueIds.size).toBe(10);
  });

  it('parses user resume text into structured draft and auto-fixes weak bullets and missing keywords', () => {
    const rawResume = `Priya Sharma
priya@example.com | +91 9811122233 | github.com/priyasharma
EXPERIENCE
Backend Intern | Acme Corp | Jun 2025 - Aug 2025
- Worked on building backend routes
SKILLS
Node.js, Express
EDUCATION
B.Tech Computer Science 2026`;

    const analysis = runDeterministicAtsAnalysis({
      resumeId: 'r-priya',
      fileName: 'Priya_Resume.pdf',
      resumeText: rawResume,
      targetRole: 'Backend Developer',
      experienceLevel: 'fresher',
    });

    const parsed = parseResumeTextToDraft(rawResume, analysis);
    expect(parsed.fullName).toBe('Priya Sharma');
    expect(parsed.email).toBe('priya@example.com');
    expect(parsed.experience[0].role).toBe('Backend Intern');

    const { fixedDraft, appliedFixes } = applyAutoFixesToDraft(parsed, analysis);
    expect(appliedFixes.length).toBeGreaterThan(0);
    expect(fixedDraft.summary.length).toBeGreaterThan(20);
    expect(fixedDraft.experience[0].bullets[0]).toMatch(/^Engineered and shipped/i);

    const reScored = runDeterministicAtsAnalysis({
      resumeId: 'r-priya-fixed',
      fileName: 'Priya_Resume_Fixed.txt',
      resumeText: resumeDraftToPlainText(fixedDraft),
      targetRole: 'Backend Developer',
      experienceLevel: 'fresher',
    });
    expect(reScored.scores.overall).toBeGreaterThanOrEqual(analysis.scores.overall);
  });

  it('generates valid escaped LaTeX for Overleaf and extracts scoreable text back', () => {
    expect(escapeLatex('Cut latency 40% & saved $500_mo')).toBe(
      'Cut latency 40\\% \\& saved \\$500\\_mo'
    );

    const tex = generateLatexFromDraft(DEFAULT_RESUME_DRAFT, TOP_10_RESUME_TEMPLATES[0]);
    expect(tex).toContain('\\documentclass');
    expect(tex).toContain('\\begin{document}');
    expect(tex).toContain('\\end{document}');
    expect(tex).toContain(DEFAULT_RESUME_DRAFT.fullName);

    const extracted = extractPlainTextFromLatex(tex);
    expect(extracted).toContain(DEFAULT_RESUME_DRAFT.fullName);
    expect(extracted).toContain('React');

    const pipeHeaderDraft = parseResumeTextToDraft(
      'Shubhanshu Kumar Arya\nGhaziabad, India | github.com/shubhanshukumarwork-gif | linkedin.com/in/shubhanshu-kumar-arya-81604b288'
    );
    expect(pipeHeaderDraft.location).toBe('Ghaziabad, India');
    expect(CURATED_SHOWCASE_RESUMES.length).toBeGreaterThanOrEqual(12);
  });
});
