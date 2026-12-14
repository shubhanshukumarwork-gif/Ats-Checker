import type { ResumeAnalysis, Suggestion } from '../types';

const DEFAULT_ROLE_KEYWORDS: Record<string, string[]> = {
  'full stack': [
    'React', 'TypeScript', 'JavaScript', 'Node.js', 'Express', 'REST API',
    'SQL', 'MongoDB', 'PostgreSQL', 'Git', 'Docker', 'CI/CD', 'Tailwind CSS',
    'Testing', 'AWS', 'Authentication', 'JWT',
  ],
  frontend: [
    'React', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'HTML5',
    'CSS3', 'Accessibility', 'Vite', 'Webpack', 'Jest', 'Performance', 'Git',
    'State Management', 'REST API',
  ],
  backend: [
    'Node.js', 'Express', 'TypeScript', 'Python', 'Java', 'PostgreSQL',
    'MySQL', 'MongoDB', 'Redis', 'REST API', 'Microservices', 'Docker',
    'Kubernetes', 'AWS', 'CI/CD', 'Security', 'Authentication',
  ],
  data: [
    'Python', 'SQL', 'Pandas', 'NumPy', 'Machine Learning', 'Statistics',
    'Data Visualization', 'ETL', 'TensorFlow', 'PyTorch', 'Spark', 'AWS',
  ],
  general: [
    'JavaScript', 'TypeScript', 'Python', 'React', 'Node.js', 'SQL', 'Git',
    'REST API', 'Docker', 'AWS', 'CI/CD', 'Agile', 'Testing',
  ],
};

const ACTION_VERBS = new Set([
  'achieved', 'architected', 'automated', 'built', 'created', 'cut',
  'decreased', 'delivered', 'designed', 'developed', 'drove', 'engineered',
  'enhanced', 'established', 'executed', 'expanded', 'implemented', 'improved',
  'increased', 'integrated', 'launched', 'led', 'migrated', 'optimized',
  'orchestrated', 'reduced', 'refactored', 'resolved', 'scaled', 'shipped',
  'spearheaded', 'streamlined', 'tested',
]);

const WEAK_PHRASES = [
  'responsible for',
  'worked on',
  'helped with',
  'assisted in',
  'involved in',
  'tasked with',
  'duties included',
  'participated in',
];

const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'that', 'this', 'from', 'your', 'will', 'have',
  'are', 'our', 'you', 'work', 'experience', 'years', 'team', 'using', 'able',
  'role', 'skills', 'strong', 'knowledge', 'good', 'looking', 'build', 'such',
  'including', 'must', 'plus', 'preferred', 'required', 'ability', 'into',
  'more', 'than', 'about', 'other', 'all', 'also', 'well', 'both', 'their',
]);

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(normalizedText: string, keyword: string): boolean {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return false;
  if (/^[a-z0-9\s]+$/.test(kw)) {
    const pattern = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
    return pattern.test(normalizedText);
  }
  return normalizedText.includes(kw);
}

/**
 * Extracts target keywords from an optional Job Description or infers role-relevant benchmarks.
 */
export function extractTargetKeywords(jobDescription?: string, targetRole?: string): string[] {
  const jd = (jobDescription || '').trim();
  if (jd.length >= 25) {
    const knownCatalog = Array.from(
      new Set(Object.values(DEFAULT_ROLE_KEYWORDS).flat())
    );
    const matchedKnown = knownCatalog.filter((kw) => containsKeyword(jd.toLowerCase(), kw));

    // Also pull capitalized/technical terms or repeated domain words from the JD
    const tokenMatches = jd.match(/\b[A-Za-z][A-Za-z0-9.+#/-]{1,24}\b/g) || [];
    const freq = new Map<string, { label: string; count: number }>();
    for (const raw of tokenMatches) {
      const lower = raw.toLowerCase();
      if (lower.length < 3 || STOP_WORDS.has(lower)) continue;
      if (/^\d+$/.test(lower)) continue;
      const existing = freq.get(lower);
      if (existing) {
        existing.count += 1;
      } else {
        freq.set(lower, { label: raw, count: 1 });
      }
    }

    const extracted = Array.from(freq.values())
      .filter((item) => item.count >= 2 || /[+#./]/.test(item.label) || /^[A-Z]{2,}$/.test(item.label))
      .sort((a, b) => b.count - a.count)
      .map((item) => item.label);

    const combined = [...matchedKnown];
    for (const term of extracted) {
      if (!combined.some((k) => k.toLowerCase() === term.toLowerCase())) {
        combined.push(term);
      }
      if (combined.length >= 22) break;
    }

    if (combined.length >= 5) {
      return combined.slice(0, 20);
    }
  }

  const role = (targetRole || '').toLowerCase();
  if (role.includes('front')) return DEFAULT_ROLE_KEYWORDS.frontend;
  if (role.includes('back')) return DEFAULT_ROLE_KEYWORDS.backend;
  if (role.includes('data') || role.includes('ml') || role.includes('ai')) {
    return DEFAULT_ROLE_KEYWORDS.data;
  }
  if (role.includes('full')) return DEFAULT_ROLE_KEYWORDS['full stack'];
  return DEFAULT_ROLE_KEYWORDS['full stack'];
}

function detectSections(text: string): string[] {
  const checks: Array<[string, RegExp]> = [
    ['Summary', /\b(summary|objective|profile|about)\b/i],
    ['Experience', /\b(experience|employment|internship|work history)\b/i],
    ['Projects', /\b(projects|portfolio)\b/i],
    ['Skills', /\b(skills|technologies|tech stack|competencies)\b/i],
    ['Education', /\b(education|academic|university|college|b\.?tech|bachelor|master)\b/i],
    ['Certifications', /\b(certifications?|licenses?|awards?|achievements?)\b/i],
  ];
  return checks.filter(([, re]) => re.test(text)).map(([name]) => name);
}

function extractBullets(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 15 && l.length < 320);

  const bulletLines = lines.filter((l) => /^([•\-–—*]|\d+[.)])\s+/.test(l));
  if (bulletLines.length >= 3) {
    return bulletLines.map((l) => l.replace(/^([•\-–—*]|\d+[.)])\s+/, '').trim());
  }

  return lines.filter((l) => l.split(/\s+/).length >= 6).slice(0, 18);
}

/**
 * Computes a deterministic, text-grounded ATS analysis from extracted resume text.
 */
export function runDeterministicAtsAnalysis(params: {
  resumeId: string;
  fileName: string;
  resumeText: string;
  jobDescription?: string;
  targetRole?: string;
}): ResumeAnalysis {
  const { resumeId, fileName, resumeText, jobDescription, targetRole } = params;
  const cleanText = resumeText.replace(/\s+/g, ' ').trim();
  const normalized = cleanText.toLowerCase();
  const words = cleanText ? cleanText.split(/\s+/) : [];
  const wordCount = words.length;

  const targetKeywords = extractTargetKeywords(jobDescription, targetRole);
  const found: string[] = [];
  const missing: string[] = [];

  for (const kw of targetKeywords) {
    if (containsKeyword(normalized, kw)) {
      found.push(kw);
    } else {
      missing.push(kw);
    }
  }

  const matchPercentage =
    targetKeywords.length > 0
      ? clamp((found.length / targetKeywords.length) * 100)
      : 0;

  // Sections & formatting analysis
  const sectionsDetected = detectSections(resumeText);
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(resumeText);
  const hasLinks = /(github\.com|linkedin\.com|https?:\/\/)/i.test(resumeText);
  const hasConsistentDates = /\b(20\d{2}|19\d{2}|present|expected)\b/i.test(resumeText);

  let formattingScore = 40;
  if (wordCount >= 220 && wordCount <= 950) formattingScore += 22;
  else if (wordCount >= 120 && wordCount <= 1300) formattingScore += 12;
  if (hasEmail) formattingScore += 10;
  if (hasPhone) formattingScore += 8;
  if (hasLinks) formattingScore += 6;
  if (hasConsistentDates) formattingScore += 6;
  formattingScore += Math.min(12, sectionsDetected.length * 2.5);
  formattingScore = clamp(formattingScore);

  // Bullet & experience analysis
  const bullets = extractBullets(resumeText);
  const quantifiedBullets = bullets.filter((b) =>
    /(\d+%|\$\d+|\d+\+|\b\d{2,}\b|\b\d+x\b|\bunder \d+s\b)/i.test(b)
  );
  const strongVerbBullets = bullets.filter((b) => {
    const firstWord = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
    return ACTION_VERBS.has(firstWord);
  });

  const weakBulletPoints = bullets
    .filter((b) => {
      const lower = b.toLowerCase();
      const hasWeakPhrase = WEAK_PHRASES.some((phrase) => lower.includes(phrase));
      const hasNumber = /\d/.test(b);
      const firstWord = lower.split(/\s+/)[0]?.replace(/[^a-z]/g, '') || '';
      const hasActionVerb = ACTION_VERBS.has(firstWord);
      return hasWeakPhrase || (!hasNumber && !hasActionVerb);
    })
    .slice(0, 5);

  const bulletCount = Math.max(bullets.length, 1);
  const metricRatio = quantifiedBullets.length / bulletCount;
  const verbRatio = strongVerbBullets.length / bulletCount;
  const hasExperienceSection = sectionsDetected.includes('Experience') || sectionsDetected.includes('Projects');
  const experienceScore = clamp(
    (hasExperienceSection ? 42 : 20) +
      metricRatio * 34 +
      verbRatio * 24
  );

  // Skills & education scores
  const hasSkillsSection = sectionsDetected.includes('Skills');
  const skillsScore = clamp(
    (hasSkillsSection ? 32 : 14) + matchPercentage * 0.68
  );

  const hasEducationSection = sectionsDetected.includes('Education');
  const hasDegreeKeywords = /\b(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?s\.?|bachelor|master|computer science|engineering|university|institute|gpa|cgpa)\b/i.test(
    resumeText
  );
  const educationScore = clamp(
    (hasEducationSection ? 55 : 25) +
      (hasDegreeKeywords ? 35 : 0) +
      (sectionsDetected.includes('Certifications') ? 10 : 0)
  );

  const keywordMatchScore = clamp(matchPercentage);
  const overallScore = clamp(
    keywordMatchScore * 0.34 +
      formattingScore * 0.22 +
      skillsScore * 0.18 +
      experienceScore * 0.18 +
      educationScore * 0.08
  );

  // Actionable suggestions grounded in actual gaps
  const suggestions: Suggestion[] = [];
  let sid = 1;

  if (missing.length > 0) {
    suggestions.push({
      id: String(sid++),
      type: 'missing_keyword',
      category: 'Keywords & Skills',
      title: `Add ${Math.min(5, missing.length)} Missing Target Keywords`,
      description: `Your resume is missing relevant terms${targetRole ? ` for ${targetRole}` : ''}: ${missing
        .slice(0, 6)
        .join(', ')}. Incorporate the ones you genuinely have experience with into your Skills and Experience bullets.`,
      priority: matchPercentage < 65 ? 'high' : 'medium',
    });
  }

  if (quantifiedBullets.length < Math.ceil(bullets.length * 0.45)) {
    suggestions.push({
      id: String(sid++),
      type: 'weak_bullet',
      category: 'Experience Impact',
      title: 'Quantify More Bullet Achievements',
      description: `Only ${quantifiedBullets.length} of ${bullets.length || 0} detected bullets include measurable metrics. Add numbers such as latency reductions, user counts, revenue, or test coverage percentages.`,
      priority: 'high',
    });
  }

  if (weakBulletPoints.length > 0) {
    suggestions.push({
      id: String(sid++),
      type: 'weak_bullet',
      category: 'Action Verbs',
      title: 'Replace Passive Framing with Strong Action Verbs',
      description:
        'Start every bullet with concrete verbs like Architected, Optimized, Shipped, or Automated rather than passive phrases such as "Responsible for" or "Worked on".',
      priority: 'high',
    });
  }

  if (!hasEmail || !hasPhone || !hasLinks) {
    const missingContact = [
      !hasEmail && 'email address',
      !hasPhone && 'phone number',
      !hasLinks && 'GitHub/LinkedIn URL',
    ].filter(Boolean);
    suggestions.push({
      id: String(sid++),
      type: 'improvement',
      category: 'Contact Header',
      title: 'Complete ATS-Readable Contact Information',
      description: `Could not clearly parse: ${missingContact.join(', ')}. Place plain-text links and contact details in the main document body (not inside images or PDF headers).`,
      priority: 'medium',
    });
  }

  if (wordCount < 220 || wordCount > 950) {
    suggestions.push({
      id: String(sid++),
      type: 'improvement',
      category: 'Formatting & Length',
      title: wordCount < 220 ? 'Expand Thin Resume Content' : 'Tighten Resume Length for 1-Page ATS Scan',
      description:
        wordCount < 220
          ? `Detected only ${wordCount} words. Most competitive technical resumes contain 350–700 concise words across Summary, Experience, Projects, Skills, and Education.`
          : `Detected ${wordCount} words. Consider trimming older or repetitive bullets to keep your resume crisp and scannable.`,
      priority: 'medium',
    });
  }

  const missingSections = ['Summary', 'Experience', 'Skills', 'Education'].filter(
    (s) => !sectionsDetected.includes(s)
  );
  if (missingSections.length > 0) {
    suggestions.push({
      id: String(sid++),
      type: 'improvement',
      category: 'Section Structure',
      title: 'Use Standard ATS Section Headings',
      description: `Standard ATS headings not clearly detected: ${missingSections.join(', ')}. Using conventional headings ensures automated parsers map your history accurately.`,
      priority: 'low',
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: String(sid++),
      type: 'improvement',
      category: 'Polish',
      title: 'Strong ATS Baseline — Tailor Per Application',
      description:
        'Your resume already has clear sections, metrics, and strong keyword density. Paste a specific Job Description before uploading to fine-tune keyword alignment.',
      priority: 'low',
    });
  }

  return {
    id: `analysis-${resumeId}`,
    resumeId,
    fileName,
    targetRole: targetRole?.trim() || undefined,
    analysisSource: 'heuristic',
    summary: `Parsed ${wordCount} words across ${sectionsDetected.length} detected sections (${sectionsDetected.join(', ') || 'none'}). Matched ${found.length} of ${targetKeywords.length} target keywords.`,
    wordCount,
    sectionsDetected,
    scores: {
      overall: overallScore,
      keywordMatch: keywordMatchScore,
      formatting: formattingScore,
      skills: skillsScore,
      experience: experienceScore,
      education: educationScore,
    },
    keywords: {
      found,
      missing,
      matchPercentage,
    },
    suggestions,
    weakBulletPoints,
    createdAt: new Date().toISOString(),
  };
}
