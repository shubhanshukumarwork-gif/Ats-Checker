import { describe, it, expect } from 'vitest';
import { runDeterministicAtsAnalysis } from '../atsEngine.ts';

describe('runDeterministicAtsAnalysis', () => {
  it('scores a strong targeted resume higher than a sparse resume', () => {
    const strong = runDeterministicAtsAnalysis({
      resumeId: 'r-strong',
      fileName: 'strong.pdf',
      targetRole: 'Full Stack Developer',
      jobDescription: 'React TypeScript Node.js Express Docker AWS REST API SQL',
      resumeText: `Jane Doe | jane@example.com | +1 555-123-4567 | github.com/jane
SUMMARY
Full Stack Engineer with 3+ years building web applications.
TECHNICAL SKILLS
React, TypeScript, Node.js, Express, REST API, SQL, Docker, AWS, Git
EXPERIENCE
- Architected 12 REST API endpoints cutting p95 latency by 42%.
- Shipped TypeScript React dashboard used by 15,000+ monthly active users.
EDUCATION
B.S. in Computer Science, 2023`,
    });

    const sparse = runDeterministicAtsAnalysis({
      resumeId: 'r-sparse',
      fileName: 'sparse.pdf',
      targetRole: 'Full Stack Developer',
      jobDescription: 'React TypeScript Node.js Express Docker AWS REST API SQL',
      resumeText: `John
- Responsible for general office tasks
- Worked on things`,
    });

    expect(strong.scores.overall).toBeGreaterThan(sparse.scores.overall);
    expect(strong.keywords.found).toContain('React');
    expect(strong.keywords.found).toContain('AWS');
    expect(sparse.weakBulletPoints.length).toBeGreaterThan(0);
    expect(sparse.suggestions.some((s) => s.priority === 'high')).toBe(true);
  });
});
