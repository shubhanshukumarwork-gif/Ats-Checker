import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import JSZip from 'jszip';
import { createApp } from '../app.ts';
import { db } from '../store/db.ts';
import { resetCachedSecretForTests, verifySessionToken } from '../config/security.ts';

async function buildValidDocxBuffer(text: string): Promise<Buffer> {
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>'
  );
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`
  );
  return zip.generateAsync({ type: 'nodebuffer' });
}

async function getCsrf(agent: ReturnType<typeof request.agent>): Promise<string> {
  const res = await agent.get('/api/auth/csrf');
  expect(res.status).toBe(200);
  return res.body.csrfToken as string;
}

describe('ATSChecker API & Security', () => {
  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    delete process.env.GEMINI_API_KEY;
    resetCachedSecretForTests();
    db.resetForTests();
  });

  it('sets strict security headers and rejects unauthenticated API access', async () => {
    const app = createApp();
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.headers['x-content-type-options']).toBe('nosniff');
    expect(health.headers['x-frame-options']).toBe('DENY');
    expect(health.headers['permissions-policy']).toContain('camera=()');
    expect(health.headers['content-security-policy']).toContain("object-src 'none'");

    const resumes = await request(app).get('/api/resumes');
    expect(resumes.status).toBe(401);
  });

  it('rejects mutating requests without a valid CSRF token', async () => {
    const app = createApp();
    const res = await request(app).post('/api/auth/signup').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'StrongPassword123!',
    });
    expect(res.status).toBe(403);
  });

  it('rejects alg=none JWT tokens', () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({ sub: '1', sid: '1', email: 'a@b.com', exp: Math.floor(Date.now() / 1000) + 3600 })
    ).toString('base64url');
    expect(verifySessionToken(`${header}.${payload}.`)).toBeNull();
  });

  it('supports signup, login, HttpOnly cookie auth, logout invalidation, and user isolation', async () => {
    const app = createApp();
    const agentA = request.agent(app);
    const csrfA = await getCsrf(agentA);

    // Weak password rejected
    const weakRes = await agentA
      .post('/api/auth/signup')
      .set('X-CSRF-Token', csrfA)
      .send({ name: 'Alice', email: 'alice@example.com', password: '123' });
    expect(weakRes.status).toBe(400);

    // Valid signup
    const signupRes = await agentA
      .post('/api/auth/signup')
      .set('X-CSRF-Token', csrfA)
      .send({ name: 'Alice', email: 'alice@example.com', password: 'StrongPassword123!' });
    expect(signupRes.status).toBe(201);
    expect(signupRes.body.user.email).toBe('alice@example.com');
    const rawCookie = signupRes.headers['set-cookie'];
    const setCookie = Array.isArray(rawCookie) ? rawCookie.join(';') : rawCookie || '';
    expect(setCookie).toContain('HttpOnly');

    // Analyze text as Alice
    const analyzeRes = await agentA
      .post('/api/resumes/analyze-text')
      .set('X-CSRF-Token', csrfA)
      .send({
        fileName: 'Alice_Resume.pdf',
        targetRole: 'Full Stack Developer',
        resumeText:
          'Alice Smith alice@example.com +1 555-010-9999 github.com/alice\nSUMMARY\nReact TypeScript Node.js Express SQL\nEXPERIENCE\n- Built 5 REST APIs reducing latency by 40%\nEDUCATION\nB.Tech Computer Science 2026',
      });
    expect(analyzeRes.status).toBe(201);
    const resumeId = analyzeRes.body.resume.id as string;

    // User B cannot access Alice's resume analysis
    const agentB = request.agent(app);
    const csrfB = await getCsrf(agentB);
    await agentB
      .post('/api/auth/signup')
      .set('X-CSRF-Token', csrfB)
      .send({ name: 'Bob', email: 'bob@example.com', password: 'AnotherStrongPassword1!' });

    const forbiddenAnalysis = await agentB.get(`/api/resumes/${resumeId}/analysis`);
    expect(forbiddenAnalysis.status).toBe(404);

    // Logout invalidates Alice's session
    const logoutRes = await agentA.post('/api/auth/logout').set('X-CSRF-Token', csrfA);
    expect(logoutRes.status).toBe(200);

    const afterLogout = await agentA.get('/api/auth/me');
    expect(afterLogout.status).toBe(401);
  });

  it('validates uploaded file magic bytes, rejects XXE/zip-slip DOCX, and parses valid DOCX', async () => {
    const app = createApp();
    const agent = request.agent(app);
    const csrf = await getCsrf(agent);

    await agent.post('/api/auth/demo').set('X-CSRF-Token', csrf);

    // Fake PDF magic bytes
    const fakePdf = await agent
      .post('/api/resumes/upload')
      .set('X-CSRF-Token', csrf)
      .attach('resume', Buffer.from('MZ-not-a-pdf'), 'malware.pdf');
    expect(fakePdf.status).toBe(400);

    // Malicious DOCX with XXE DOCTYPE
    const xxeZip = new JSZip();
    xxeZip.file(
      'word/document.xml',
      '<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><w:document>&xxe;</w:document>'
    );
    const xxeBuffer = await xxeZip.generateAsync({ type: 'nodebuffer' });
    const xxeRes = await agent
      .post('/api/resumes/upload')
      .set('X-CSRF-Token', csrf)
      .attach('resume', xxeBuffer, 'evil.docx');
    expect(xxeRes.status).toBe(400);

    // Valid DOCX upload
    const validDocx = await buildValidDocxBuffer(
      'Shubhanshu Arya shubh@example.com +91 9876543210 github.com/shubh SUMMARY Full Stack Developer SKILLS React TypeScript Node.js Express SQL Docker EXPERIENCE - Engineered 8 REST APIs reducing latency by 35% EDUCATION B.Tech Computer Science 2027'
    );
    const uploadRes = await agent
      .post('/api/resumes/upload')
      .set('X-CSRF-Token', csrf)
      .field('targetRole', 'Full Stack Developer')
      .field('jobDescription', 'Looking for React TypeScript Node.js Docker AWS engineer')
      .attach('resume', validDocx, '../path-attempt/MyResume.docx');

    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.resume.fileName).toBe('MyResume.docx');
    expect(uploadRes.body.analysis.keywords.found).toContain('React');
    expect(uploadRes.body.analysis.keywords.missing).toContain('AWS');

    const chatRes = await agent
      .post('/api/resumes/chat')
      .set('X-CSRF-Token', csrf)
      .send({
        resumeId: uploadRes.body.resume.id,
        question: 'Where should I add missing keywords?',
      });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.reply).toContain('AWS');
  });

  it('serves showcase resumes and scrubs PII on opt-in showcase submissions', async () => {
    const app = createApp();
    const listRes = await request(app).get('/api/showcase');
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.length).toBeGreaterThanOrEqual(4);

    const agent = request.agent(app);
    const csrf = await getCsrf(agent);
    await agent.post('/api/auth/demo').set('X-CSRF-Token', csrf);

    const highScoreText = `Maya Kapoor | maya.private@gmail.com | +91 9811199999
SUMMARY
Full Stack Developer building React, TypeScript, Node.js, Express, REST API, SQL, Docker, AWS, CI/CD, Git, Jest applications.
TECHNICAL SKILLS
React, TypeScript, JavaScript, Node.js, Express, REST API, SQL, MongoDB, PostgreSQL, Docker, AWS, CI/CD, Git, Tailwind CSS, Testing, JWT, Authentication
EXPERIENCE
Software Engineer | CloudScale | 2024 - 2026
- Architected 12 REST API endpoints cutting p95 latency by 45% across 20,000+ users.
- Automated Docker and CI/CD Jest pipelines reducing deployment failures by 60%.
EDUCATION
B.Tech Computer Science 2024`;

    const analyzeRes = await agent
      .post('/api/resumes/analyze-text')
      .set('X-CSRF-Token', csrf)
      .send({
        fileName: 'Maya_Resume.pdf',
        targetRole: 'Full Stack Developer',
        experienceLevel: 'mid',
        resumeText: highScoreText,
      });
    expect(analyzeRes.status).toBe(201);
    expect(analyzeRes.body.analysis.scores.overall).toBeGreaterThanOrEqual(80);

    const submitRes = await agent
      .post('/api/showcase/submit')
      .set('X-CSRF-Token', csrf)
      .send({
        resumeId: analyzeRes.body.resume.id,
        displayName: 'Maya Kapoor',
        linkedinUrl: 'https://www.linkedin.com/in/maya-kapoor',
      });
    expect(submitRes.status).toBe(201);
    expect(submitRes.body.redactedResumeText).not.toContain('maya.private@gmail.com');
    expect(submitRes.body.redactedResumeText).not.toContain('9811199999');
    expect(submitRes.body.linkedinUrl).toBe('https://www.linkedin.com/in/maya-kapoor');
  });
});
