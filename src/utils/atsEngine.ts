import type {
  CompanyTier,
  ExperienceLevel,
  PassCheckItem,
  PassVerdict,
  ResumeAnalysis,
  Suggestion,
} from '../types';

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

const FAANG_BENCHMARK_KEYWORDS = [
  'Data Structures',
  'Algorithms',
  'System Design',
  'Distributed Systems',
  'Scalability',
  'Latency',
  'Unit Testing',
  'CI/CD',
  'Cloud',
];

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
 * Extracts target keywords from an optional Job Description or infers role/tier-relevant benchmarks.
 */
export function extractTargetKeywords(
  jobDescription?: string,
  targetRole?: string,
  companyTier: CompanyTier = 'standard'
): string[] {
  const jd = (jobDescription || '').trim();
  if (jd.length >= 25) {
    const knownCatalog = Array.from(
      new Set([...Object.values(DEFAULT_ROLE_KEYWORDS).flat(), ...FAANG_BENCHMARK_KEYWORDS])
    );
    const matchedKnown = knownCatalog.filter((kw) => containsKeyword(jd.toLowerCase(), kw));

    const tokenMatches = jd.match(/\b[A-Za-z][A-Za-z0-9.+#/-]{1,24}\b/g) || [];
    const freq = new Map<string, { label: string; count: number }>();
    for (const raw of tokenMatches) {
      const lower = raw.toLowerCase();
      if (lower.length < 3 || STOP_WORDS.has(lower)) continue;
      if (/^\d+$/.test(lower)) continue;
      const existing = freq.get(lower);
      if (existing) existing.count += 1;
      else freq.set(lower, { label: raw, count: 1 });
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
  let base = DEFAULT_ROLE_KEYWORDS['full stack'];
  if (role.includes('front')) base = DEFAULT_ROLE_KEYWORDS.frontend;
  else if (role.includes('back')) base = DEFAULT_ROLE_KEYWORDS.backend;
  else if (role.includes('data') || role.includes('ml') || role.includes('ai')) {
    base = DEFAULT_ROLE_KEYWORDS.data;
  }

  if (companyTier === 'faang') {
    const merged = [...base];
    for (const kw of ['Data Structures', 'Algorithms', 'System Design', 'Scalability', 'Testing']) {
      if (!merged.some((k) => k.toLowerCase() === kw.toLowerCase())) {
        merged.push(kw);
      }
    }
    return merged;
  }

  return base;
}

function detectSections(text: string): string[] {
  const checks: Array<[string, RegExp]> = [
    ['Summary', /\b(summary|objective|profile|about)\b/i],
    ['Experience', /\b(experience|employment|internship|work history)\b/i],
    ['Projects', /\b(projects|portfolio)\b/i],
    ['Skills', /\b(skills|technologies|tech stack|competencies)\b/i],
    ['Education', /\b(education|academic|university|college|b\.?tech|bachelor|master)\b/i],
    ['Certifications', /\b(certifications?|licenses?|awards?|achievements?|leadership)\b/i],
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

function hasQuantifiedMetric(bullet: string): boolean {
  // Ignore standalone 4-digit years like 2023/2026 so dates aren't mistaken for impact metrics
  const withoutYears = bullet.replace(/\b(19|20)\d{2}\b/g, '');
  return /(\d+%|\$\d+|\d+\+|\b\d+(?:\.\d+)?x\b|\b\d+(?:\.\d+)?\s*(?:ms|s|sec|users|req|k|m)\b|\b\d{1,4}\b)/i.test(
    withoutYears
  );
}

function buildPassVerdict(params: {
  overallScore: number;
  keywordMatch: number;
  formattingScore: number;
  experienceScore: number;
  wordCount: number;
  experienceLevel: ExperienceLevel;
  companyTier: CompanyTier;
  hasContact: boolean;
  sectionsDetected: string[];
  quantifiedCount: number;
  totalBullets: number;
}): PassVerdict {
  const {
    overallScore,
    keywordMatch,
    formattingScore,
    wordCount,
    experienceLevel,
    companyTier,
    hasContact,
    sectionsDetected,
    quantifiedCount,
    totalBullets,
  } = params;

  const threshold = companyTier === 'faang' ? 80 : experienceLevel === 'fresher' ? 70 : 75;

  const [minWords, maxWords] =
    experienceLevel === 'fresher'
      ? [220, 680]
      : experienceLevel === 'mid'
      ? [280, 850]
      : [360, 1150];

  const requiredSections =
    experienceLevel === 'fresher'
      ? ['Skills', 'Education']
      : ['Experience', 'Skills', 'Education'];

  const hasCoreSections =
    requiredSections.every((s) => sectionsDetected.includes(s)) &&
    (sectionsDetected.includes('Experience') || sectionsDetected.includes('Projects'));

  const minQuantifiedTarget =
    companyTier === 'faang'
      ? Math.max(2, Math.ceil(totalBullets * 0.55))
      : experienceLevel === 'fresher'
      ? Math.max(1, Math.ceil(totalBullets * 0.35))
      : Math.max(2, Math.ceil(totalBullets * 0.45));

  const checklist: PassCheckItem[] = [
    {
      label: 'Parseable Contact & Links',
      passed: hasContact,
      detail: hasContact
        ? 'Email, phone, and profile links detected.'
        : 'Missing parseable email, phone, or GitHub/LinkedIn link.',
    },
    {
      label: `ATS Length (${minWords}–${maxWords} words for ${experienceLevel})`,
      passed: wordCount >= minWords && wordCount <= maxWords,
      detail: `${wordCount} words detected.`,
    },
    {
      label: 'Core Section Headings',
      passed: hasCoreSections,
      detail: `Detected: ${sectionsDetected.join(', ') || 'None'}.`,
    },
    {
      label: `Keyword Alignment (${companyTier === 'faang' ? '65%+' : '55%+'} target)`,
      passed: keywordMatch >= (companyTier === 'faang' ? 65 : 55),
      detail: `${keywordMatch}% keyword match rate.`,
    },
    {
      label: companyTier === 'faang' ? 'FAANG XYZ Impact Metrics' : 'Quantified Achievements',
      passed: quantifiedCount >= minQuantifiedTarget,
      detail: `${quantifiedCount} of ${totalBullets} bullets show measurable impact (target ${minQuantifiedTarget}+).`,
    },
    {
      label: 'ATS Structure Score',
      passed: formattingScore >= 70,
      detail: `Formatting score is ${formattingScore}%.`,
    },
  ];

  const criticalFails = checklist.filter((c) => !c.passed).length;
  const willPass = overallScore >= threshold && criticalFails <= 1;

  if (willPass) {
    return {
      status: 'strong_pass',
      label:
        companyTier === 'faang'
          ? 'Strong Pass (FAANG-Ready)'
          : `Strong Pass (${experienceLevel === 'fresher' ? 'Fresher' : experienceLevel === 'mid' ? 'Mid-Level' : 'Senior'})`,
      threshold,
      willPass: true,
      summary: `Scores ${overallScore}% against the ${threshold}% ${companyTier === 'faang' ? 'FAANG' : experienceLevel} benchmark with strong structure and impact.`,
      checklist,
    };
  }

  if (overallScore >= threshold - 12) {
    return {
      status: 'borderline',
      label: 'Borderline — Fix High-Priority Gaps',
      threshold,
      willPass: false,
      summary: `Scores ${overallScore}% (target ${threshold}%+). Addressing the ${criticalFails} failed check(s) below should push this past screening.`,
      checklist,
    };
  }

  return {
    status: 'needs_revision',
    label: 'Likely Filtered Out — Needs Revision',
    threshold,
    willPass: false,
    summary: `Scores ${overallScore}% (target ${threshold}%+). Apply the AI fix suggestions or rebuild using an ATS-safe template before applying.`,
    checklist,
  };
}

/**
 * Computes a deterministic, experience- and tier-calibrated ATS analysis from extracted resume text.
 */
export function runDeterministicAtsAnalysis(params: {
  resumeId: string;
  fileName: string;
  resumeText: string;
  jobDescription?: string;
  targetRole?: string;
  experienceLevel?: ExperienceLevel;
  companyTier?: CompanyTier;
}): ResumeAnalysis {
  const {
    resumeId,
    fileName,
    resumeText,
    jobDescription,
    targetRole,
    experienceLevel = 'fresher',
    companyTier = 'standard',
  } = params;

  const cleanText = resumeText.replace(/\s+/g, ' ').trim();
  const normalized = cleanText.toLowerCase();
  const words = cleanText ? cleanText.split(/\s+/) : [];
  const wordCount = words.length;

  const targetKeywords = extractTargetKeywords(jobDescription, targetRole, companyTier);
  const found: string[] = [];
  const missing: string[] = [];

  for (const kw of targetKeywords) {
    if (containsKeyword(normalized, kw)) found.push(kw);
    else missing.push(kw);
  }

  const matchPercentage =
    targetKeywords.length > 0 ? clamp((found.length / targetKeywords.length) * 100) : 0;

  const sectionsDetected = detectSections(resumeText);
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(resumeText);
  const hasLinks = /(github\.com|linkedin\.com|https?:\/\/)/i.test(resumeText);
  const hasConsistentDates = /\b(20\d{2}|19\d{2}|present|expected)\b/i.test(resumeText);

  const [optMinWords, optMaxWords] =
    experienceLevel === 'fresher'
      ? [220, 680]
      : experienceLevel === 'mid'
      ? [280, 850]
      : [360, 1150];

  let formattingScore = companyTier === 'faang' ? 34 : 40;
  if (wordCount >= optMinWords && wordCount <= optMaxWords) formattingScore += 24;
  else if (wordCount >= 140 && wordCount <= optMaxWords + 250) formattingScore += 12;
  if (hasEmail) formattingScore += 10;
  if (hasPhone) formattingScore += 8;
  if (hasLinks) formattingScore += 8;
  if (hasConsistentDates) formattingScore += 6;
  formattingScore += Math.min(12, sectionsDetected.length * 2.5);
  formattingScore = clamp(formattingScore);

  const bullets = extractBullets(resumeText);
  const quantifiedBullets = bullets.filter(hasQuantifiedMetric);
  const strongVerbBullets = bullets.filter((b) => {
    const firstWord = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
    return ACTION_VERBS.has(firstWord);
  });

  const weakBulletPoints = bullets
    .filter((b) => {
      const lower = b.toLowerCase();
      const hasWeakPhrase = WEAK_PHRASES.some((phrase) => lower.includes(phrase));
      const hasMetric = hasQuantifiedMetric(b);
      const firstWord = lower.split(/\s+/)[0]?.replace(/[^a-z]/g, '') || '';
      const hasActionVerb = ACTION_VERBS.has(firstWord);
      return hasWeakPhrase || (companyTier === 'faang' ? !hasMetric || !hasActionVerb : !hasMetric && !hasActionVerb);
    })
    .slice(0, 6);

  const bulletCount = Math.max(bullets.length, 1);
  const metricRatio = quantifiedBullets.length / bulletCount;
  const verbRatio = strongVerbBullets.length / bulletCount;

  const hasExperienceSection = sectionsDetected.includes('Experience');
  const hasProjectsSection = sectionsDetected.includes('Projects');
  const expBase =
    experienceLevel === 'fresher'
      ? hasExperienceSection || hasProjectsSection
        ? 44
        : 18
      : hasExperienceSection
      ? 42
      : hasProjectsSection
      ? 26
      : 15;

  const metricWeight = companyTier === 'faang' ? 38 : 34;
  const verbWeight = companyTier === 'faang' ? 22 : 24;
  const experienceScore = clamp(expBase + metricRatio * metricWeight + verbRatio * verbWeight);

  const hasSkillsSection = sectionsDetected.includes('Skills');
  const skillsScore = clamp((hasSkillsSection ? 32 : 14) + matchPercentage * 0.68);

  const hasEducationSection = sectionsDetected.includes('Education');
  const hasDegreeKeywords =
    /\b(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?s\.?|bachelor|master|computer science|engineering|university|institute|gpa|cgpa)\b/i.test(
      resumeText
    );
  const educationScore = clamp(
    (hasEducationSection ? 55 : 25) +
      (hasDegreeKeywords ? 35 : 0) +
      (sectionsDetected.includes('Certifications') ? 10 : 0)
  );

  const keywordMatchScore = clamp(matchPercentage);

  // Calibrate overall category weights per experience level
  const weights =
    experienceLevel === 'fresher'
      ? { kw: 0.30, fmt: 0.22, skills: 0.20, exp: 0.16, edu: 0.12 }
      : experienceLevel === 'mid'
      ? { kw: 0.34, fmt: 0.20, skills: 0.18, exp: 0.22, edu: 0.06 }
      : { kw: 0.32, fmt: 0.18, skills: 0.16, exp: 0.29, edu: 0.05 };

  const overallScore = clamp(
    keywordMatchScore * weights.kw +
      formattingScore * weights.fmt +
      skillsScore * weights.skills +
      experienceScore * weights.exp +
      educationScore * weights.edu
  );

  const suggestions: Suggestion[] = [];
  let sid = 1;

  if (missing.length > 0) {
    suggestions.push({
      id: String(sid++),
      type: 'missing_keyword',
      category: 'Keywords & Skills',
      title: `Add ${Math.min(5, missing.length)} Missing Target Keywords`,
      description: `Missing relevant terms${targetRole ? ` for ${targetRole}` : ''}: ${missing
        .slice(0, 6)
        .join(', ')}. Place authentic ones in your Skills section and inside project/work bullets.`,
      priority: matchPercentage < 65 ? 'high' : 'medium',
    });
  }

  if (companyTier === 'faang' && quantifiedBullets.length < Math.ceil(bullets.length * 0.55)) {
    suggestions.push({
      id: String(sid++),
      type: 'weak_bullet',
      category: 'FAANG XYZ Impact',
      title: 'Apply Google XYZ Formula to Bullets',
      description: `FAANG screeners expect measurable scale in most bullets ("Accomplished [X] as measured by [Y], by doing [Z]"). Only ${quantifiedBullets.length} of ${bullets.length} bullets show clear numbers.`,
      priority: 'high',
    });
  } else if (quantifiedBullets.length < Math.ceil(bullets.length * 0.4)) {
    suggestions.push({
      id: String(sid++),
      type: 'weak_bullet',
      category: 'Experience Impact',
      title: 'Quantify More Bullet Achievements',
      description: `Only ${quantifiedBullets.length} of ${bullets.length || 0} bullets include measurable metrics. Add numbers like latency reduction, user count, throughput, or test coverage.`,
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
        'Start bullets with concrete verbs (Architected, Engineered, Optimized, Automated) rather than "Responsible for" or "Worked on".',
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
      description: `Could not parse: ${missingContact.join(', ')}. Keep contact text as plain text at the top rather than inside icons or images.`,
      priority: 'medium',
    });
  }

  if (wordCount < optMinWords || wordCount > optMaxWords) {
    suggestions.push({
      id: String(sid++),
      type: 'improvement',
      category: 'Length Calibration',
      title:
        wordCount < optMinWords
          ? `Expand Content for ${experienceLevel === 'fresher' ? 'Fresher' : experienceLevel} Role`
          : 'Tighten Resume Length for ATS Scan',
      description:
        wordCount < optMinWords
          ? `Detected ${wordCount} words. Target ${optMinWords}–${optMaxWords} concise words for a ${experienceLevel} profile.`
          : `Detected ${wordCount} words. Trim repetitive bullets to stay within ${optMinWords}–${optMaxWords} words.`,
      priority: 'medium',
    });
  }

  if (experienceLevel === 'fresher' && !hasProjectsSection) {
    suggestions.push({
      id: String(sid++),
      type: 'improvement',
      category: 'Fresher Profile',
      title: 'Add a Dedicated Technical Projects Section',
      description:
        'For fresher/new-grad roles, a strong Projects section with deployed links and metrics carries major screening weight alongside Education.',
      priority: 'high',
    });
  }

  const passVerdict = buildPassVerdict({
    overallScore,
    keywordMatch: keywordMatchScore,
    formattingScore,
    experienceScore,
    wordCount,
    experienceLevel,
    companyTier,
    hasContact: hasEmail && hasPhone,
    sectionsDetected,
    quantifiedCount: quantifiedBullets.length,
    totalBullets: bullets.length,
  });

  return {
    id: `analysis-${resumeId}`,
    resumeId,
    fileName,
    targetRole: targetRole?.trim() || undefined,
    experienceLevel,
    companyTier,
    analysisSource: 'heuristic',
    summary: `Evaluated for ${experienceLevel} (${companyTier === 'faang' ? 'FAANG / Big Tech' : 'Standard'}) • ${wordCount} words across ${sectionsDetected.length} sections • Matched ${found.length}/${targetKeywords.length} keywords.`,
    wordCount,
    sectionsDetected,
    extractedText: resumeText.slice(0, 25000),
    extractedTextSnippet: resumeText.slice(0, 2500),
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
    passVerdict,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Free, instant Resume Fix Coach response generator (works both offline and as fallback).
 */
export function generateResumeFixReply(params: {
  question: string;
  analysis?: ResumeAnalysis | null;
}): string {
  const { question, analysis } = params;
  const q = question.toLowerCase();

  if (!analysis) {
    return [
      'Upload or paste a resume first, or open any template in the Resume Builder!',
      'Once analyzed, I can rewrite your weak bullets using the Google XYZ formula, place missing keywords naturally, and check FAANG / Fresher pass readiness.',
    ].join('\n\n');
  }

  const weak = analysis.weakBulletPoints;
  const missing = analysis.keywords.missing;
  const verdict = analysis.passVerdict;

  if (q.includes('bullet') || q.includes('rewrite') || q.includes('xyz') || q.includes('weak')) {
    if (weak.length === 0) {
      return 'Good news: no glaring passive bullets were flagged! To push even higher (especially for FAANG), verify every top bullet follows: "Accomplished [X] as measured by [Y% or latency/users], by doing [Z tech stack]".';
    }
    const examples = weak.slice(0, 3).map((b, i) => {
      const cleaned = b.replace(/^(responsible for|worked on|helped with|assisted in)\s+/i, '');
      return `${i + 1}. Original: "${b}"\n   Fix (XYZ): "Engineered ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1).replace(/\.$/, '')}, reducing latency by [X%] / serving [N+] users using [${analysis.keywords.found.slice(0, 2).join(', ') || 'TypeScript, Node.js'}]."`;
    });
    return `Here are concrete rewrites for your flagged bullets:\n\n${examples.join('\n\n')}\n\nReplace the bracketed placeholders with your real metrics, then update them in the Resume Builder.`;
  }

  if (q.includes('keyword') || q.includes('missing') || q.includes('skill')) {
    if (missing.length === 0) {
      return `You matched 100% of the target keywords (${analysis.keywords.found.join(', ')})! Focus next on quantifying your experience bullets and verifying clean 1-page layout.`;
    }
    const topMissing = missing.slice(0, 6);
    return `Top missing keywords to add (only if you genuinely have them):\n• ${topMissing.join('\n• ')}\n\nWhere to place them:\n1. Group them inside Technical Skills (e.g., "Cloud & DevOps: ${topMissing.slice(0, 3).join(', ')}").\n2. Mention 1–2 of them directly in an Experience or Project bullet showing *how* you used them.`;
  }

  if (q.includes('pass') || q.includes('faang') || q.includes('fresher') || q.includes('score') || q.includes('80')) {
    const failed = verdict?.checklist.filter((c) => !c.passed) || [];
    const topFixes = analysis.suggestions
      .slice(0, 3)
      .map((s, i) => `${i + 1}. [${s.priority.toUpperCase()}] ${s.title}: ${s.description}`);

    return [
      `Current Score: ${analysis.scores.overall}% (${verdict?.label || 'Assessed'}).`,
      failed.length > 0
        ? `Failed Checks:\n${failed.map((f) => `• ${f.label}: ${f.detail}`).join('\n')}`
        : 'All core checklist items passed!',
      topFixes.length > 0 ? `Fastest Fixes:\n${topFixes.join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  if (q.includes('summary') || q.includes('bio')) {
    const role = analysis.targetRole || 'Software Engineer';
    const levelLabel =
      analysis.experienceLevel === 'senior'
        ? 'Senior'
        : analysis.experienceLevel === 'mid'
        ? 'Mid-Level'
        : 'Computer Science Undergraduate / Entry-Level';
    const skills = analysis.keywords.found.slice(0, 5).join(', ') || 'React, TypeScript, Node.js, SQL';
    return `Here is an ATS-friendly Summary tailored for ${role}:\n\n"${levelLabel} ${role} specializing in ${skills}. Proven track record building scalable, tested applications with measurable performance and reliability gains. Seeking to deliver high-impact engineering outcomes."`;
  }

  // General tailored coaching response
  const priorityOne = analysis.suggestions[0];
  return [
    `Your resume scored ${analysis.scores.overall}% (Keywords ${analysis.scores.keywordMatch}%, Formatting ${analysis.scores.formatting}%, Experience ${analysis.scores.experience}%).`,
    priorityOne
      ? `Top priority right now — ${priorityOne.title}: ${priorityOne.description}`
      : 'Your baseline looks solid!',
    missing.length > 0
      ? `Quick win: weave in ${missing.slice(0, 4).join(', ')} where truthful, or ask me to "rewrite my weak bullets" or "write a stronger summary".`
      : 'Ask me to "rewrite my weak bullets", "check FAANG readiness", or "write a summary".',
  ].join('\n\n');
}
