import type { ExperienceLevel, ResumeAnalysis } from '../types';

export interface ResumeExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface ResumeProjectItem {
  name: string;
  tech: string;
  link: string;
  bullets: string[];
}

export interface ResumeDraft {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string;
  summary: string;
  skills: string;
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  education: string;
  certifications: string;
}

export interface ResumeTemplateSpec {
  id: string;
  name: string;
  platform: string;
  bestFor: string;
  recommendedLevel: ExperienceLevel;
  accentColor: string;
  fontStyle: 'serif' | 'sans' | 'monoHeader';
  headerAlign: 'center' | 'left';
  sectionOrder: Array<'summary' | 'education' | 'experience' | 'projects' | 'skills' | 'certifications'>;
  starterDraft: Partial<ResumeDraft>;
}

export const DEFAULT_RESUME_DRAFT: ResumeDraft = {
  fullName: 'Alex Rivera',
  headline: 'Full Stack Software Engineer',
  email: 'alex.rivera@example.com',
  phone: '+1 (555) 014-8920',
  location: 'Austin, TX',
  links: 'github.com/alexrivera | linkedin.com/in/alexrivera',
  summary:
    'Computer Science undergraduate building full-stack web applications with React, TypeScript, Node.js, Express, MongoDB, and MySQL. Strong grounding in C++ Data Structures & Algorithms.',
  skills:
    'Languages: C++, TypeScript, JavaScript, SQL, HTML5, CSS3\nFrontend: React.js, Next.js, Tailwind CSS, Vite, Recharts\nBackend: Node.js, Express.js, REST APIs, JWT Authentication, MySQL, MongoDB\nTools & Testing: Git, GitHub, Jest, Docker, Postman',
  experience: [
    {
      role: 'Web Development Intern',
      company: 'Wemizy',
      period: 'Feb 2026 - Apr 2026',
      location: 'Remote',
      bullets: [
        'Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual staff lookup time by 45%.',
        'Resolved 25+ UI, integration, and slow-loading defects across core pages and added Jest unit tests to keep production workflows stable.',
      ],
    },
  ],
  projects: [
    {
      name: 'ATSChecker — Resume Optimizer',
      tech: 'React, TypeScript, Node.js, Express, Gemini API, Tailwind CSS',
      link: 'github.com/shubhanshukumarwork-gif/Ats-Checker',
      bullets: [
        'Engineered an ATS analyzer parsing PDF/DOCX uploads in under 5s across keyword match, formatting, skills, experience, and education.',
        'Built an interactive Resume Builder with 10 ATS templates and real-time bullet optimization.',
      ],
    },
  ],
  education:
    'B.Tech in Computer Science — KIET Group of Institutions (2023 – May 2027 Expected)',
  certifications:
    'AWS Certified Solutions Architect – Associate | Oracle Cloud Infrastructure Generative AI Professional',
};

export const TOP_10_RESUME_TEMPLATES: ResumeTemplateSpec[] = [
  {
    id: 'jakes-overleaf',
    name: "Jake's Resume (Overleaf Classic)",
    platform: 'Overleaf / r/EngineeringResumes',
    bestFor: 'SWE & New-Grad Tech (99% ATS Parse Rate)',
    recommendedLevel: 'fresher',
    accentColor: '#111827',
    fontStyle: 'serif',
    headerAlign: 'center',
    sectionOrder: ['education', 'experience', 'projects', 'skills', 'certifications', 'summary'],
    starterDraft: {},
  },
  {
    id: 'harvard-ocs',
    name: 'Harvard OCS Authoritative',
    platform: 'Harvard Career Services',
    bestFor: 'University Grads & Research Internships',
    recommendedLevel: 'fresher',
    accentColor: '#7c2d12',
    fontStyle: 'serif',
    headerAlign: 'center',
    sectionOrder: ['summary', 'education', 'experience', 'projects', 'skills', 'certifications'],
    starterDraft: {},
  },
  {
    id: 'faangpath-minimal',
    name: 'FAANGPath Big Tech Minimal',
    platform: 'FAANGPath',
    bestFor: 'Google / Meta / Amazon Screening',
    recommendedLevel: 'mid',
    accentColor: '#1d4ed8',
    fontStyle: 'sans',
    headerAlign: 'center',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    starterDraft: {
      headline: 'Software Development Engineer (FAANG Target)',
    },
  },
  {
    id: 'stanford-newgrad',
    name: 'Stanford Career Fresher',
    platform: 'Stanford Career Education',
    bestFor: 'Students & Campus Placements (0–1 yrs)',
    recommendedLevel: 'fresher',
    accentColor: '#991b1b',
    fontStyle: 'sans',
    headerAlign: 'left',
    sectionOrder: ['education', 'skills', 'projects', 'experience', 'certifications', 'summary'],
    starterDraft: {
      headline: 'B.Tech CS Student | Full Stack & DSA',
    },
  },
  {
    id: 'deedy-clean',
    name: 'Deedy Single-Column Tech',
    platform: 'Deedy-Resume (GitHub Standard)',
    bestFor: 'Fast-Growing Startups & Product Companies',
    recommendedLevel: 'mid',
    accentColor: '#0f766e',
    fontStyle: 'monoHeader',
    headerAlign: 'left',
    sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'],
    starterDraft: {},
  },
  {
    id: 'google-xyz-senior',
    name: 'Google XYZ Impact (Senior)',
    platform: 'Tech Interview Handbook',
    bestFor: 'Senior Engineers & Architecture Roles',
    recommendedLevel: 'senior',
    accentColor: '#1e3a8a',
    fontStyle: 'sans',
    headerAlign: 'left',
    sectionOrder: ['summary', 'experience', 'skills', 'projects', 'education', 'certifications'],
    starterDraft: {
      headline: 'Senior Software Engineer — Distributed Systems',
    },
  },
  {
    id: 'pm-growth',
    name: 'Product & Growth (APM/PM)',
    platform: 'Exponent / Product School',
    bestFor: 'Product Management & Growth Roles',
    recommendedLevel: 'mid',
    accentColor: '#4338ca',
    fontStyle: 'sans',
    headerAlign: 'left',
    sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'],
    starterDraft: {
      headline: 'Associate Product Manager | User Growth & Analytics',
      skills:
        'Product Strategy, SQL, A/B Testing, Roadmapping, Jira, Figma, Cohort Analytics, User Research',
    },
  },
  {
    id: 'ml-research',
    name: 'Data Science & ML Lab',
    platform: 'Kaggle / NeurIPS Style',
    bestFor: 'AI / ML Engineer & Data Science',
    recommendedLevel: 'fresher',
    accentColor: '#0369a1',
    fontStyle: 'serif',
    headerAlign: 'center',
    sectionOrder: ['summary', 'skills', 'projects', 'experience', 'education', 'certifications'],
    starterDraft: {
      headline: 'Machine Learning & Data Engineer',
      skills:
        'Python, SQL, PyTorch, TensorFlow, Scikit-Learn, Pandas, NumPy, Docker, AWS, FastAPI',
    },
  },
  {
    id: 'wharton-consulting',
    name: 'Wharton / Consulting Sharp',
    platform: 'Wharton & MBB Standard',
    bestFor: 'Consulting, Analyst & FinTech',
    recommendedLevel: 'mid',
    accentColor: '#1f2937',
    fontStyle: 'serif',
    headerAlign: 'center',
    sectionOrder: ['summary', 'education', 'experience', 'skills', 'projects', 'certifications'],
    starterDraft: {
      headline: 'Business & Technology Analyst',
    },
  },
  {
    id: 'modern-ats-safe',
    name: 'Modern ATS-Safe Accent',
    platform: 'ATSChecker Verified Layout',
    bestFor: 'All Roles (Clean Single-Column + Indigo)',
    recommendedLevel: 'fresher',
    accentColor: '#4f46e5',
    fontStyle: 'sans',
    headerAlign: 'left',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    starterDraft: {},
  },
];

type ParsedSectionKey =
  | 'header'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications';

function matchSectionHeading(line: string): ParsedSectionKey | null {
  const clean = line.replace(/[:\-_=|]+$/g, '').trim().toLowerCase();
  if (clean.length > 42) return null;
  if (/^(summary|objective|profile|about me)$/i.test(clean)) return 'summary';
  if (/^(skills|technical skills|technologies|tech stack|core competencies)$/i.test(clean)) {
    return 'skills';
  }
  if (/^(experience|work experience|employment|internships?|professional experience)$/i.test(clean)) {
    return 'experience';
  }
  if (/^(projects|technical projects|key projects|personal projects)$/i.test(clean)) {
    return 'projects';
  }
  if (/^(education|academic background|academics)$/i.test(clean)) {
    return 'education';
  }
  if (/^(certifications?|licenses?|achievements?|leadership & achievements|awards?)$/i.test(clean)) {
    return 'certifications';
  }
  return null;
}

function parseEntryBlock(lines: string[], kind: 'experience' | 'projects') {
  const cleaned = lines.map((l) => l.trim()).filter(Boolean);
  if (cleaned.length === 0) return [];

  const entries: Array<{ title: string; bullets: string[] }> = [];
  let current: { title: string; bullets: string[] } | null = null;

  for (const line of cleaned) {
    const isBullet = /^([•\-–—*]|\d+[.)])\s+/.test(line);
    if (isBullet) {
      const bulletText = line.replace(/^([•\-–—*]|\d+[.)])\s+/, '').trim();
      if (!current) {
        current = { title: kind === 'experience' ? 'Role' : 'Project', bullets: [] };
        entries.push(current);
      }
      current.bullets.push(bulletText);
    } else if (!current || current.bullets.length > 0 || line.includes('|') || line.includes('—')) {
      current = { title: line, bullets: [] };
      entries.push(current);
    } else {
      current.title = `${current.title} | ${line}`;
    }
  }

  return entries.map((entry) => {
    const parts = entry.title.split(/\s*[|—]\s*/).map((p) => p.trim()).filter(Boolean);
    if (kind === 'experience') {
      return {
        role: parts[0] || 'Software Engineer',
        company: parts[1] || '',
        period: parts[2] || '',
        location: parts[3] || '',
        bullets: entry.bullets.length > 0 ? entry.bullets : ['Contributed to engineering deliverables.'],
      } satisfies ResumeExperienceItem;
    }
    return {
      name: parts[0] || 'Project',
      tech: parts[1] || '',
      link: parts[2] || '',
      bullets: entry.bullets.length > 0 ? entry.bullets : ['Designed and built application features.'],
    } satisfies ResumeProjectItem;
  });
}

/**
 * Parses a user's uploaded/pasted resume text into a structured, editable ResumeDraft
 * without overwriting their real content with template defaults.
 */
export function parseResumeTextToDraft(
  rawText: string,
  analysis?: ResumeAnalysis | null
): ResumeDraft {
  const text = (rawText || '').trim();
  if (!text) {
    return { ...DEFAULT_RESUME_DRAFT };
  }

  const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const buckets: Record<ParsedSectionKey, string[]> = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
  };

  let activeSection: ParsedSectionKey = 'header';
  for (const line of rawLines) {
    const detected = matchSectionHeading(line);
    if (detected) {
      activeSection = detected;
      continue;
    }
    buckets[activeSection].push(line);
  }

  const headerText = buckets.header.join(' | ');
  const emailMatch = text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
  const phoneMatch = text.match(/(\+?\d[\d\s\-()]{7,}\d)/);
  const linkMatches = text.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com)\/[^\s|,;]+/gi) || [];
  const headerSegments = buckets.header
    .flatMap((l) => l.split(/\s*[|•]\s*/))
    .map((part) => part.trim())
    .filter(Boolean);

  const firstLine = buckets.header[0] || rawLines[0] || 'Candidate Name';
  const fullName =
    firstLine.includes('@') || firstLine.length > 60
      ? firstLine.split(/[|•,]/)[0].trim().slice(0, 60) || 'Candidate Name'
      : firstLine;

  const extractedLocation =
    headerSegments.find(
      (part) =>
        /,/.test(part) &&
        !part.includes('@') &&
        !/(github\.com|linkedin\.com|https?:\/\/)/i.test(part) &&
        !/\d{7,}/.test(part) &&
        part !== fullName
    )?.slice(0, 60) || '';

  const experience = parseEntryBlock(buckets.experience, 'experience') as ResumeExperienceItem[];
  const projects = parseEntryBlock(buckets.projects, 'projects') as ResumeProjectItem[];

  // Fallback if PDF extraction merged lines without clear headings
  const fallbackBullets =
    experience.length === 0 && projects.length === 0
      ? rawLines
          .filter((l) => /^([•\-–—*])\s+/.test(l) || l.split(/\s+/).length >= 6)
          .slice(0, 5)
          .map((l) => l.replace(/^([•\-–—*])\s+/, '').trim())
      : [];

  return {
    fullName,
    headline: analysis?.targetRole || 'Software Engineer',
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].trim() : '',
    location: extractedLocation,
    links: Array.from(new Set(linkMatches)).join(' | ') || (headerText.includes('http') ? '' : ''),
    summary: buckets.summary.join(' '),
    skills:
      buckets.skills.join('\n') ||
      (analysis?.keywords.found.length ? analysis.keywords.found.join(', ') : ''),
    experience:
      experience.length > 0
        ? experience
        : fallbackBullets.length > 0
        ? [
            {
              role: analysis?.targetRole || 'Experience Highlights',
              company: '',
              period: '',
              location: '',
              bullets: fallbackBullets,
            },
          ]
        : [],
    projects,
    education: buckets.education.join('\n'),
    certifications: buckets.certifications.join('\n'),
  };
}

function strengthenWeakBullet(bullet: string, targetKeywords: string[]): string {
  let updated = bullet.trim();
  if (!updated) return updated;

  updated = updated
    .replace(/^responsible for\s+/i, 'Managed and delivered ')
    .replace(/^worked on\s+/i, 'Engineered and shipped ')
    .replace(/^helped with\s+/i, 'Collaborated to build and optimize ')
    .replace(/^assisted in\s+/i, 'Implemented and supported ')
    .replace(/^involved in\s+/i, 'Contributed to designing and delivering ')
    .replace(/^tasked with\s+/i, 'Executed and delivered ');

  // Capitalize first letter
  updated = updated.charAt(0).toUpperCase() + updated.slice(1);

  // Add metric prompt if no quantitative metric exists yet
  const withoutYears = updated.replace(/\b(19|20)\d{2}\b/g, '');
  const hasMetric = /(\d+%|\$\d+|\d+\+|\b\d+x\b|\b\d{1,4}\b)/i.test(withoutYears);
  if (!hasMetric) {
    const cleanEnd = updated.replace(/\.$/, '');
    const hintTech = targetKeywords[0] ? ` using ${targetKeywords[0]}` : '';
    updated = `${cleanEnd}${hintTech}, improving reliability and performance by [X%] for [N+] users.`;
  }

  return updated;
}

/**
 * Applies concrete automated ATS improvements to a ResumeDraft and returns what changed.
 */
export function applyAutoFixesToDraft(
  draft: ResumeDraft,
  analysis?: ResumeAnalysis | null
): { fixedDraft: ResumeDraft; appliedFixes: string[] } {
  const appliedFixes: string[] = [];
  const next: ResumeDraft = structuredClone(draft);
  const missingKeywords = analysis?.keywords.missing || [];
  const targetKeywords = analysis?.keywords.found || [];

  // 1. Strengthen passive/unquantified bullets across Experience and Projects
  let bulletFixes = 0;
  next.experience = next.experience.map((exp) => ({
    ...exp,
    bullets: exp.bullets.map((b) => {
      const improved = strengthenWeakBullet(b, targetKeywords);
      if (improved !== b) bulletFixes += 1;
      return improved;
    }),
  }));

  next.projects = next.projects.map((proj) => ({
    ...proj,
    bullets: proj.bullets.map((b) => {
      const improved = strengthenWeakBullet(b, targetKeywords);
      if (improved !== b) bulletFixes += 1;
      return improved;
    }),
  }));

  if (bulletFixes > 0) {
    appliedFixes.push(`Strengthened ${bulletFixes} bullet(s) with action verbs and XYZ impact framing.`);
  }

  // 2. Add a concise ATS Summary if missing
  if (!next.summary.trim()) {
    const role = next.headline || analysis?.targetRole || 'Software Engineer';
    const topSkills = (targetKeywords.length > 0 ? targetKeywords : ['React', 'TypeScript', 'Node.js', 'SQL']).slice(0, 5);
    next.summary = `Results-driven ${role} skilled in ${topSkills.join(', ')}. Focused on building reliable, scalable applications with measurable performance and clean engineering practices.`;
    appliedFixes.push('Added a concise, keyword-aligned ATS Summary section.');
  }

  // 3. Append missing target keywords cleanly into Skills if absent
  if (missingKeywords.length > 0) {
    const lowerSkills = next.skills.toLowerCase();
    const toAppend = missingKeywords
      .filter((kw) => !lowerSkills.includes(kw.toLowerCase()))
      .slice(0, 5);
    if (toAppend.length > 0) {
      next.skills = next.skills.trim()
        ? `${next.skills.trim()}\nAdditional Target Skills (verify proficiency): ${toAppend.join(', ')}`
        : `Technical Skills: ${toAppend.join(', ')}`;
      appliedFixes.push(`Added ${toAppend.length} missing target keyword(s) to Skills (${toAppend.join(', ')}).`);
    }
  }

  // 4. Ensure Education placeholder exists for fresher roles if empty
  if (!next.education.trim() && analysis?.experienceLevel === 'fresher') {
    next.education = 'Degree & Major — University / Institution Name (Graduation Year)';
    appliedFixes.push('Added Education section template for fresher ATS screening.');
  }

  if (appliedFixes.length === 0) {
    appliedFixes.push('Resume structure and bullets already meet ATS baseline checks.');
  }

  return { fixedDraft: next, appliedFixes };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates an ATS-clean Word (.doc) HTML document blob ready for immediate download.
 */
export function buildResumeWordDocBlob(draft: ResumeDraft, template?: ResumeTemplateSpec): Blob {
  const accent = template?.accentColor || '#1e3a8a';
  const font = template?.fontStyle === 'serif' ? 'Georgia, serif' : 'Arial, Helvetica, sans-serif';
  const align = template?.headerAlign === 'center' ? 'center' : 'left';

  const contactLine = [draft.location, draft.phone, draft.email, draft.links]
    .filter(Boolean)
    .map(escapeHtml)
    .join(' | ');

  const sectionHtml = (title: string, body: string) =>
    body
      ? `<h2 style="font-size:11pt;text-transform:uppercase;letter-spacing:0.6px;color:${accent};border-bottom:1px solid ${accent};margin:12pt 0 4pt 0;padding-bottom:2pt;">${title}</h2>${body}`
      : '';

  const expHtml = draft.experience
    .map(
      (e) =>
        `<p style="margin:6pt 0 2pt 0;font-weight:bold;">${escapeHtml(e.role)}${
          e.company ? ` — ${escapeHtml(e.company)}` : ''
        } <span style="float:right;font-weight:normal;color:#4b5563;">${escapeHtml(e.period)}</span></p>` +
        (e.location ? `<p style="margin:0 0 2pt 0;font-style:italic;color:#4b5563;">${escapeHtml(e.location)}</p>` : '') +
        `<ul style="margin:2pt 0 6pt 16pt;padding:0;">${e.bullets
          .filter((b) => b.trim())
          .map((b) => `<li style="margin-bottom:2pt;">${escapeHtml(b)}</li>`)
          .join('')}</ul>`
    )
    .join('');

  const projHtml = draft.projects
    .map(
      (p) =>
        `<p style="margin:6pt 0 2pt 0;font-weight:bold;">${escapeHtml(p.name)}${
          p.tech ? ` <span style="font-weight:normal;color:#4b5563;">| ${escapeHtml(p.tech)}</span>` : ''
        }</p>` +
        `<ul style="margin:2pt 0 6pt 16pt;padding:0;">${p.bullets
          .filter((b) => b.trim())
          .map((b) => `<li style="margin-bottom:2pt;">${escapeHtml(b)}</li>`)
          .join('')}</ul>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${escapeHtml(draft.fullName || 'Resume')}</title></head>
<body style="font-family:${font};font-size:10.5pt;color:#111827;line-height:1.35;margin:0.5in;">
  <div style="text-align:${align};border-bottom:2px solid ${accent};padding-bottom:6pt;margin-bottom:10pt;">
    <h1 style="margin:0;font-size:18pt;">${escapeHtml(draft.fullName || 'Resume')}</h1>
    ${draft.headline ? `<p style="margin:2pt 0;color:${accent};font-weight:bold;">${escapeHtml(draft.headline)}</p>` : ''}
    <p style="margin:2pt 0;font-size:9.5pt;color:#4b5563;">${contactLine}</p>
  </div>
  ${sectionHtml('Summary', draft.summary.trim() ? `<p style="margin:4pt 0;">${escapeHtml(draft.summary)}</p>` : '')}
  ${sectionHtml('Skills', draft.skills.trim() ? `<p style="margin:4pt 0;white-space:pre-line;">${escapeHtml(draft.skills)}</p>` : '')}
  ${sectionHtml('Experience', expHtml)}
  ${sectionHtml('Projects', projHtml)}
  ${sectionHtml('Education', draft.education.trim() ? `<p style="margin:4pt 0;white-space:pre-line;">${escapeHtml(draft.education)}</p>` : '')}
  ${sectionHtml('Certifications', draft.certifications.trim() ? `<p style="margin:4pt 0;white-space:pre-line;">${escapeHtml(draft.certifications)}</p>` : '')}
</body>
</html>`;

  return new Blob([html], { type: 'application/msword;charset=utf-8' });
}

export function resumeDraftToPlainText(draft: ResumeDraft): string {
  const lines: string[] = [
    draft.fullName,
    [draft.location, draft.phone, draft.email, draft.links].filter(Boolean).join(' | '),
    '',
  ];

  if (draft.summary.trim()) {
    lines.push('SUMMARY', draft.summary.trim(), '');
  }
  if (draft.skills.trim()) {
    lines.push('SKILLS', draft.skills.trim(), '');
  }
  if (draft.experience.length > 0) {
    lines.push('EXPERIENCE');
    for (const exp of draft.experience) {
      lines.push(`${exp.role} | ${exp.company} | ${exp.period} | ${exp.location}`);
      for (const b of exp.bullets.filter((x) => x.trim())) {
        lines.push(`- ${b.trim()}`);
      }
      lines.push('');
    }
  }
  if (draft.projects.length > 0) {
    lines.push('PROJECTS');
    for (const proj of draft.projects) {
      lines.push(`${proj.name} | ${proj.tech}${proj.link ? ` | ${proj.link}` : ''}`);
      for (const b of proj.bullets.filter((x) => x.trim())) {
        lines.push(`- ${b.trim()}`);
      }
      lines.push('');
    }
  }
  if (draft.education.trim()) {
    lines.push('EDUCATION', draft.education.trim(), '');
  }
  if (draft.certifications.trim()) {
    lines.push('CERTIFICATIONS', draft.certifications.trim(), '');
  }

  return lines.join('\n').trim();
}
