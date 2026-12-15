// server/app.ts
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

// server/middleware/auth.ts
import crypto3 from "node:crypto";

// server/config/security.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
var SESSION_TTL_MS = 1e3 * 60 * 60 * 24 * 7;
var cachedSecret = null;
function getSessionSecret() {
  if (cachedSecret) {
    return cachedSecret;
  }
  const envSecret = process.env.SESSION_SECRET || process.env.JWT_SECRET;
  if (envSecret && envSecret.length >= 32) {
    cachedSecret = envSecret;
    return cachedSecret;
  }
  if (process.env.NODE_ENV === "production" && !process.env.VERCEL) {
    throw new Error("SESSION_SECRET environment variable (min 32 chars) is required in production.");
  }
  const secretFile = path.resolve(process.cwd(), ".session_secret");
  try {
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, "utf-8").trim();
      if (existing.length >= 32) {
        cachedSecret = existing;
        return cachedSecret;
      }
    }
  } catch {
  }
  const generated = crypto.randomBytes(32).toString("hex");
  try {
    if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
      fs.writeFileSync(secretFile, generated, { mode: 384 });
    }
  } catch {
  }
  console.warn(
    "[security] SESSION_SECRET not set; using ephemeral/instance-local secret. Configure SESSION_SECRET in production."
  );
  cachedSecret = generated;
  return cachedSecret;
}
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `${salt}:${derived.toString("hex")}`;
}
async function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, expected.length, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function validatePasswordStrength(password) {
  if (typeof password !== "string") {
    return "Password is required.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (password.length > 128) {
    return "Password must not exceed 128 characters.";
  }
  return null;
}
function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64url");
}
function base64UrlDecode(input) {
  return Buffer.from(input, "base64url").toString("utf-8");
}
function signSessionToken(userId, sessionId, email, name, plan) {
  const now = Math.floor(Date.now() / 1e3);
  const exp = now + Math.floor(SESSION_TTL_MS / 1e3);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      sid: sessionId,
      email,
      ...name ? { name } : {},
      ...plan ? { plan } : {},
      iat: now,
      exp
    })
  );
  const signingInput = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", getSessionSecret()).update(signingInput).digest("base64url");
  return `${signingInput}.${signature}`;
}
function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const segments = token.split(".");
  if (segments.length !== 3) return null;
  const [headerB64, payloadB64, signatureB64] = segments;
  if (!headerB64 || !payloadB64 || !signatureB64) return null;
  try {
    const header = JSON.parse(base64UrlDecode(headerB64));
    if (header.alg !== "HS256" || header.typ !== "JWT") {
      return null;
    }
    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(signingInput).digest();
    const providedSig = Buffer.from(signatureB64, "base64url");
    if (providedSig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(providedSig, expectedSig)) return null;
    const payload = JSON.parse(base64UrlDecode(payloadB64));
    const now = Math.floor(Date.now() / 1e3);
    if (!payload.sub || !payload.sid || typeof payload.exp !== "number" || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
function getSessionTtlMs() {
  return SESSION_TTL_MS;
}

// server/store/db.ts
import fs2 from "node:fs";
import path2 from "node:path";
import crypto2 from "node:crypto";

// src/data/showcaseResumes.ts
var CURATED_SHOWCASE_RESUMES = [
  {
    id: "showcase-swe-fresher-1",
    candidateName: "Shubhanshu Kumar Arya",
    headline: "Full Stack Developer \u2022 B.Tech CS (2027)",
    targetRole: "Full Stack Developer",
    experienceLevel: "fresher",
    companyTier: "standard",
    atsScore: 91,
    templateId: "jakes-overleaf",
    templateName: "Jake's Resume (Overleaf Classic)",
    sourceLabel: "Verified Contributor Profile",
    isRealProfile: true,
    linkedinUrl: "https://www.linkedin.com/in/shubhanshu-kumar-arya-81604b288/",
    githubUrl: "https://github.com/shubhanshukumarwork-gif",
    whyItScoredHigh: [
      "Opens with clean single-column hierarchy and zero tables/graphics",
      "Quantifies internship impact (5+ Next.js views, 10+ MySQL APIs, 25+ defects resolved)",
      "Pairs full-stack projects with live GitHub & deployment links plus AWS/OCI certifications"
    ],
    standoutKeywords: ["React.js", "TypeScript", "Node.js", "Express.js", "MySQL", "MongoDB", "JWT", "Jest", "Git"],
    sampleBullets: [
      "Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual lookup effort for internal staff.",
      "Resolved 25+ UI, integration, and slow-loading defects across core pages, adding Jest unit tests to keep production workflows stable."
    ],
    redactedResumeText: `Shubhanshu Kumar Arya
Ghaziabad, India | github.com/shubhanshukumarwork-gif | linkedin.com/in/shubhanshu-kumar-arya-81604b288

SUMMARY
Computer Science undergraduate building full-stack web applications with React.js, TypeScript, Node.js, Express.js, MongoDB, and MySQL. Strong grounding in C++ Data Structures & Algorithms.

TECHNICAL SKILLS
Languages: C++, TypeScript, JavaScript, SQL, HTML5, CSS3
Frontend: React.js, Next.js, Tailwind CSS, Vite, Recharts
Backend: Node.js, Express.js, REST APIs, JWT Authentication, MySQL, MongoDB
Testing & Tools: Git, GitHub, Postman, Jira, Jest

EXPERIENCE
Web Development Intern | Wemizy | Feb 2026 - Apr 2026
- Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual lookup effort for internal staff.
- Resolved 25+ UI, integration, and slow-loading defects across core pages, adding Jest unit tests to keep production workflows stable.
- Delivered 30+ Jira tickets over 8+ weekly sprints, shipping verified fixes and reviewing peer pull requests.

PROJECTS
ATSChecker \u2014 Resume Optimizer
- Built a full-stack analyzer supporting PDF/DOCX uploads, authentication, and structured ATS scoring with React, TypeScript, Express, and Gemini API.
Smart Hostel Resource Management System
- Built a hostel operations platform with 6 modules, JWT role middleware, and 20+ indexed Express/MongoDB routes.

EDUCATION
B.Tech in Computer Science | KIET Group of Institutions | 2023 - May 2027`,
    createdAt: "2026-12-01T10:00:00.000Z"
  },
  {
    id: "showcase-faang-mid-2",
    candidateName: "Backend & Distributed Systems Benchmark",
    headline: "Software Engineer II \u2022 Distributed Systems & Cloud",
    targetRole: "Backend Developer",
    experienceLevel: "mid",
    companyTier: "faang",
    atsScore: 94,
    templateId: "google-xyz-senior",
    templateName: "Google XYZ Impact (Senior)",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Every experience bullet uses Google XYZ framing (Metric + Scale + Architecture)",
      "Explicitly surfaces System Design, Distributed Systems, Redis, Kubernetes, and p99 latency numbers",
      "Fits comfortably inside 520 words on 1 clean page"
    ],
    standoutKeywords: ["Node.js", "TypeScript", "Go", "PostgreSQL", "Redis", "Docker", "Kubernetes", "AWS", "System Design"],
    sampleBullets: [
      "Re-architected order ingestion pipeline in Go and Kafka, reducing p99 API latency by 48% (420ms to 218ms) at 14,000 req/min peak.",
      "Introduced Redis read-through caching and PostgreSQL composite indexes, cutting DB CPU utilization by 37% and saving $4,200/mo on AWS RDS."
    ],
    redactedResumeText: `Ananya Deshmukh
Bengaluru, India | Distributed Systems & Backend Engineering

SUMMARY
Backend Software Engineer with 3+ years designing high-throughput APIs, event-driven pipelines, and fault-tolerant cloud services.

TECHNICAL SKILLS
Languages: TypeScript, Go, Python, SQL
Backend & Infra: Node.js, Express, PostgreSQL, Redis, Kafka, Docker, Kubernetes, AWS, CI/CD, System Design, Data Structures, Algorithms, Unit Testing

EXPERIENCE
Software Engineer II | ScaleCart Cloud | Jul 2024 - Present
- Re-architected order ingestion pipeline in Go and Kafka, reducing p99 API latency by 48% at 14,000 req/min peak traffic.
- Introduced Redis read-through caching and PostgreSQL composite indexes, cutting DB CPU load by 37% and saving $4,200/month.
- Automated canary deployments and integration tests in CI/CD, lowering production rollbacks from 6% to 0.4% across 18 services.

Backend Engineer | FinFlow Systems | Jun 2023 - Jun 2024
- Built idempotent webhook reconciliation workers in Node.js and TypeScript processing 120,000+ daily transactions with 99.98% SLA.

EDUCATION
B.Tech in Computer Science & Engineering | 2019 - 2023`,
    createdAt: "2026-11-20T10:00:00.000Z"
  },
  {
    id: "showcase-frontend-mid-3",
    candidateName: "Senior Frontend & Design Systems Benchmark",
    headline: "Senior Frontend Engineer \u2022 Design Systems & Web Perf",
    targetRole: "Frontend Developer",
    experienceLevel: "senior",
    companyTier: "faang",
    atsScore: 92,
    templateId: "deedy-clean",
    templateName: "Deedy Single-Column Tech",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Leads with Core Web Vitals (LCP, INP, bundle size) instead of generic UI adjectives",
      "Demonstrates Accessibility (WCAG 2.1 AA), Jest/Playwright testing, and Design System adoption",
      "Clean scannable sections with zero decorative skill bars"
    ],
    standoutKeywords: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Accessibility", "Performance", "Vite", "Jest"],
    sampleBullets: [
      "Led migration of a 95k-LOC React dashboard to route-based code splitting and Vite, cutting initial JS payload by 61% and improving LCP from 3.4s to 1.3s.",
      "Built an accessible 32-component TypeScript design system adopted by 6 product squads, reducing duplicate UI code by 40%."
    ],
    redactedResumeText: `Rohan Mehta
Pune, India | Senior Frontend & Design Systems Engineer

SUMMARY
Senior Frontend Engineer with 5+ years crafting accessible, high-performance React and TypeScript web applications and multi-team design systems.

TECHNICAL SKILLS
Frontend: React, TypeScript, JavaScript, Next.js, Tailwind CSS, HTML5, CSS3, Vite, Webpack, Accessibility (WCAG), State Management
Testing & Perf: Jest, Playwright, Core Web Vitals, Performance Profiling, CI/CD, Git, REST API

EXPERIENCE
Senior Frontend Engineer | MetricPulse | Mar 2024 - Present
- Led migration of a 95k-LOC React platform to route-based code splitting and Vite, cutting initial JS bundle by 61% and improving LCP from 3.4s to 1.3s.
- Architected an accessible 32-component TypeScript design system used by 6 squads, reducing duplicate UI code by 40%.
- Virtualized high-density data grids to sustain 60fps scrolling across 10,000+ rows with zero main-thread frame drops.

Frontend Engineer | NovaPay | Jul 2021 - Feb 2024
- Shipped checkout and KYC onboarding flows in Next.js, raising mobile completion rate by 19% across 400k+ monthly visitors.

EDUCATION
B.E. in Information Technology | 2017 - 2021`,
    createdAt: "2026-11-12T10:00:00.000Z"
  },
  {
    id: "showcase-ml-fresher-4",
    candidateName: "ML & Data Engineering Benchmark",
    headline: "ML & Data Engineer \u2022 Applied NLP & Pipelines",
    targetRole: "Data / ML Engineer",
    experienceLevel: "fresher",
    companyTier: "standard",
    atsScore: 89,
    templateId: "ml-research",
    templateName: "Data Science & ML Lab",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Reports concrete model evaluation metrics (F1 score, latency) rather than vague buzzwords",
      "Shows end-to-end engineering (ETL, FastAPI serving, Docker) alongside PyTorch/SQL",
      "Tailored cleanly for fresher ML screening with strong Projects and Education placement"
    ],
    standoutKeywords: ["Python", "SQL", "PyTorch", "Pandas", "NumPy", "Machine Learning", "ETL", "Docker", "AWS"],
    sampleBullets: [
      "Trained a fine-tuned transformer classifier in PyTorch on 85,000 support tickets, raising macro-F1 from 0.74 to 0.89 and automating 62% of triage routing.",
      "Built an automated Pandas + PostgreSQL ETL pipeline processing 1.2M daily records with 99.4% schema validation pass rate."
    ],
    redactedResumeText: `Kavya Nair
Hyderabad, India | Machine Learning & Data Engineering

SUMMARY
Computer Science graduate specializing in applied Machine Learning, scalable Python ETL pipelines, and low-latency model serving.

TECHNICAL SKILLS
Languages & Data: Python, SQL, Pandas, NumPy, Statistics, ETL, Data Visualization
ML & Cloud: PyTorch, TensorFlow, Scikit-Learn, Machine Learning, Docker, AWS, FastAPI, Git

EXPERIENCE
Data Science Intern | InsightGrid Analytics | Jan 2026 - Apr 2026
- Trained a fine-tuned NLP classifier in PyTorch on 85,000 tickets, improving macro-F1 from 0.74 to 0.89 and automating 62% of routing.
- Built an automated Pandas and SQL ETL pipeline processing 1.2M daily records with 99.4% schema validation reliability.

PROJECTS
Real-Time Anomaly Detector
- Containerized a FastAPI + Docker anomaly scoring service maintaining 38ms median latency across 150 concurrent requests.

EDUCATION
B.Tech in Artificial Intelligence & Data Science | 2022 - 2026`,
    createdAt: "2026-10-28T10:00:00.000Z"
  },
  {
    id: "showcase-devops-mid-5",
    candidateName: "DevOps & SRE Infrastructure Benchmark",
    headline: "DevOps & SRE Engineer \u2022 Kubernetes & Terraform",
    targetRole: "DevOps / Cloud Engineer",
    experienceLevel: "mid",
    companyTier: "faang",
    atsScore: 93,
    templateId: "faangpath-minimal",
    templateName: "FAANGPath Big Tech Minimal",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Quantifies uptime (99.99%), MTTR reduction, and cloud cost savings clearly",
      "Covers IaC (Terraform), Kubernetes, Observability (Prometheus/Grafana), and CI/CD security"
    ],
    standoutKeywords: ["Kubernetes", "Docker", "Terraform", "AWS", "CI/CD", "Linux", "Python", "Prometheus"],
    sampleBullets: [
      "Migrated 24 stateless services to EKS with Karpenter autoscaling, trimming monthly EC2 spend by 34% ($11k/mo).",
      "Reduced mean time to recovery (MTTR) from 42 minutes to 9 minutes by automating Prometheus alert runbooks."
    ],
    redactedResumeText: `Vikramaditya Rao
Chennai, India | Site Reliability & Cloud Infrastructure

SUMMARY
Site Reliability Engineer with 3+ years automating AWS Kubernetes clusters, Terraform IaC pipelines, and zero-downtime observability stacks.

TECHNICAL SKILLS
Cloud & Containers: AWS (EKS, RDS, IAM, VPC), Kubernetes, Docker, Helm, Terraform, Linux
CI/CD & Observability: GitHub Actions, Jenkins, Prometheus, Grafana, OpenTelemetry, Python, Bash

EXPERIENCE
Site Reliability Engineer | StratusOps | May 2024 - Present
- Migrated 24 microservices to Amazon EKS with Karpenter spot autoscaling, cutting monthly EC2 spend by 34% ($11,000/month).
- Reduced incident MTTR from 42 minutes to 9 minutes via automated Prometheus alert routing and runbooks.
- Enforced container vulnerability scanning and OIDC short-lived credentials across 40+ CI/CD pipelines.

EDUCATION
B.Tech in Electronics & Communication | 2019 - 2023`,
    createdAt: "2026-10-18T10:00:00.000Z"
  },
  {
    id: "showcase-pm-mid-6",
    candidateName: "Product Management & Growth Benchmark",
    headline: "Product Manager \u2022 B2B SaaS & Activation Growth",
    targetRole: "Product Manager",
    experienceLevel: "mid",
    companyTier: "faang",
    atsScore: 90,
    templateId: "pm-growth",
    templateName: "Product & Growth (APM/PM)",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Connects product initiatives directly to retention, activation, and ARR metrics",
      "Balances technical fluency (SQL, A/B experimentation, APIs) with stakeholder execution"
    ],
    standoutKeywords: ["Product Strategy", "A/B Testing", "SQL", "Roadmapping", "Retention", "User Research", "Jira"],
    sampleBullets: [
      "Redesigned self-serve onboarding funnel after interviewing 28 churned trials, lifting Day-7 activation from 31% to 49%.",
      "Launched usage-based billing tiers across 3,500 workspaces, increasing net dollar retention by 11 percentage points."
    ],
    redactedResumeText: `Neha Kulkarni
Mumbai, India | Product Management & Growth

SUMMARY
Product Manager with 4 years scaling B2B SaaS onboarding, experimentation, and pricing loops backed by SQL funnel analysis and user research.

SKILLS
Product: Roadmapping, PRD Writing, A/B Testing, Funnel Analytics, Pricing & Packaging, GTM
Tools & Data: SQL, Amplitude, Mixpanel, Jira, Figma, Notion

EXPERIENCE
Product Manager | FlowDesk | Jan 2024 - Present
- Redesigned self-serve team onboarding after 28 customer interviews, lifting Day-7 activation from 31% to 49% (+$640k ARR impact).
- Partnered with 8 engineers to ship usage-based billing across 3,500 workspaces, raising net dollar retention by 11 points.

Associate Product Manager | CartPulse | Jun 2022 - Dec 2023
- Ran 18 checkout A/B experiments in SQL/Mixpanel, increasing mobile checkout conversion by 14%.

EDUCATION
B.E. in Computer Engineering | 2018 - 2022`,
    createdAt: "2026-10-10T10:00:00.000Z"
  },
  {
    id: "showcase-fullstack-mid-7",
    candidateName: "Full Stack TypeScript Benchmark",
    headline: "Full Stack Engineer \u2022 Next.js, GraphQL & Postgres",
    targetRole: "Full Stack Developer",
    experienceLevel: "mid",
    companyTier: "standard",
    atsScore: 90,
    templateId: "modern-ats-safe",
    templateName: "Modern ATS-Safe Accent",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Shows end-to-end ownership from React/Next.js UI down to PostgreSQL query tuning",
      "Highlights open-source contributions and automated Playwright/Jest coverage"
    ],
    standoutKeywords: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "GraphQL", "Docker", "Playwright"],
    sampleBullets: [
      "Eliminated N+1 GraphQL resolvers via DataLoader batching, cutting dashboard API response times from 680ms to 95ms.",
      "Built end-to-end Playwright test suite covering 45 critical billing and auth journeys in CI."
    ],
    redactedResumeText: `Siddharth Verma
Noida, India | Full Stack TypeScript Engineer

SUMMARY
Full Stack Engineer with 2.5 years building B2B workflow apps with Next.js, TypeScript, Node.js, GraphQL, and PostgreSQL.

TECHNICAL SKILLS
React, Next.js, TypeScript, JavaScript, Node.js, Express, GraphQL, PostgreSQL, Prisma, Tailwind CSS, Docker, Git, Jest, Playwright

EXPERIENCE
Software Engineer | OrbitDocs | Aug 2024 - Present
- Eliminated N+1 GraphQL queries using DataLoader batching, dropping median dashboard API latency from 680ms to 95ms.
- Shipped collaborative document comments and role permissions serving 25,000+ weekly active users.
- Added 45 end-to-end Playwright tests in GitHub Actions, cutting post-release hotfixes by 70%.

EDUCATION
B.Tech in Computer Science | 2020 - 2024`,
    createdAt: "2026-10-02T10:00:00.000Z"
  },
  {
    id: "showcase-mobile-fresher-8",
    candidateName: "Mobile Engineering Fresher Benchmark",
    headline: "Mobile App Developer \u2022 React Native & Kotlin",
    targetRole: "Mobile Developer",
    experienceLevel: "fresher",
    companyTier: "standard",
    atsScore: 87,
    templateId: "stanford-newgrad",
    templateName: "Stanford Career Fresher",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Cites real Play Store downloads, crash-free session rate (99.6%), and cold-start optimization",
      "Great model for freshers shipping live mobile apps on GitHub & app stores"
    ],
    standoutKeywords: ["React Native", "TypeScript", "Kotlin", "REST API", "Firebase", "SQLite", "Git", "Testing"],
    sampleBullets: [
      "Built offline-first React Native study planner with SQLite sync, reaching 4,800+ Play Store installs and 99.6% crash-free sessions.",
      "Reduced Android cold start time by 38% by lazy-loading heavy chart screens and optimizing Hermes bytecode."
    ],
    redactedResumeText: `Tanvi Joshi
Ahmedabad, India | Mobile Application Developer

SUMMARY
Final-year CS student specializing in cross-platform React Native and native Android (Kotlin) applications with offline-first architecture.

TECHNICAL SKILLS
Mobile: React Native, TypeScript, JavaScript, Kotlin, Android SDK, Expo, SQLite, AsyncStorage
Backend & Tools: Node.js, REST APIs, Firebase, Git, Jest, Play Console

EXPERIENCE
Mobile Engineering Intern | CampusHub | Dec 2025 - Mar 2026
- Reduced Android cold-start time by 38% by deferring non-critical modules and enabling Hermes engine.
- Implemented push notification deep-linking across 12 screens, improving daily session retention by 22%.

PROJECTS
StudyPulse Offline Planner
- Published an offline-first React Native app with SQLite sync reaching 4,800+ downloads and 99.6% crash-free sessions.

EDUCATION
B.E. in Computer Science | 2023 - 2027`,
    createdAt: "2026-09-25T10:00:00.000Z"
  },
  {
    id: "showcase-security-mid-9",
    candidateName: "Application Security Benchmark",
    headline: "Application Security Engineer \u2022 AppSec & Cloud",
    targetRole: "Security / Backend Engineer",
    experienceLevel: "mid",
    companyTier: "faang",
    atsScore: 91,
    templateId: "faangpath-minimal",
    templateName: "FAANGPath Big Tech Minimal",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Pairs concrete AppSec remediation counts (IDOR, SSRF, XSS, OAuth) with automated CI gates",
      "Shows coding fluency in Python, TypeScript, and Terraform alongside security audits"
    ],
    standoutKeywords: ["AppSec", "OWASP", "OAuth", "JWT", "Python", "TypeScript", "Docker", "AWS", "CI/CD"],
    sampleBullets: [
      "Triaged and remediated 40+ high-severity OWASP Top-10 vulnerabilities (IDOR, SSRF, XSS) across 15 Node.js microservices.",
      "Integrated Semgrep SAST and secret scanning into GitHub Actions, blocking 100% of hardcoded credential PRs."
    ],
    redactedResumeText: `Arjun Sengupta
Kolkata, India | Application & Cloud Security Engineer

SUMMARY
Application Security Engineer with 3 years securing Node.js, Python, and AWS cloud workloads through automated SAST/DAST and threat modeling.

TECHNICAL SKILLS
Security: OWASP Top 10, Threat Modeling, OAuth 2.0, JWT Hardening, Semgrep, Burp Suite, Trivy
Engineering: TypeScript, Python, Node.js, Docker, Kubernetes, AWS IAM, Terraform, CI/CD

EXPERIENCE
Application Security Engineer | ShieldPay | Apr 2024 - Present
- Triaged and fixed 40+ OWASP vulnerabilities (IDOR, SSRF, XSS) across 15 Node.js/Express APIs before SOC 2 Type II audit.
- Deployed Semgrep SAST and automated secret scanning across 60+ repositories, cutting mean remediation time by 52%.

EDUCATION
B.Tech in Information Security | 2019 - 2023`,
    createdAt: "2026-09-14T10:00:00.000Z"
  },
  {
    id: "showcase-systems-senior-10",
    candidateName: "Senior C++ Systems Benchmark",
    headline: "Systems & C++ Engineer \u2022 Low-Latency Storage",
    targetRole: "Systems / Backend Engineer",
    experienceLevel: "senior",
    companyTier: "faang",
    atsScore: 93,
    templateId: "google-xyz-senior",
    templateName: "Google XYZ Impact (Senior)",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Demonstrates deep Systems CS fundamentals (C++, lock-free queues, memory profiling, gRPC)",
      "Quantifies throughput and tail latency improvements clearly for senior FAANG loops"
    ],
    standoutKeywords: ["C++", "Linux", "Distributed Systems", "Data Structures", "Algorithms", "gRPC", "System Design"],
    sampleBullets: [
      "Replaced mutex-contended ring buffer with lock-free SPSC queue in C++20, boosting telemetry throughput 3.2x (1.9M msg/sec).",
      "Profiled heap fragmentation with jemalloc and perf, cutting tail memory overhead by 29% across 200+ storage nodes."
    ],
    redactedResumeText: `Karthik Subramanian
Bengaluru, India | Senior Systems & Infrastructure Engineer

SUMMARY
Systems Engineer with 6+ years building high-throughput storage engines, C++20 networking services, and distributed consensus tooling on Linux.

TECHNICAL SKILLS
C++20, Rust, Python, Linux Kernel, POSIX Threads, gRPC, RocksDB, Data Structures, Algorithms, System Design, Distributed Systems, perf, Docker

EXPERIENCE
Staff Systems Engineer | ByteStore | Feb 2023 - Present
- Replaced mutex-contended queue with a lock-free C++20 ring buffer, boosting ingestion throughput 3.2x to 1.9M messages/sec.
- Diagnosed heap fragmentation via perf and jemalloc, reducing p99 memory overhead by 29% across 200+ production nodes.

EDUCATION
M.Tech in Computer Science | 2017 - 2019`,
    createdAt: "2026-09-01T10:00:00.000Z"
  },
  {
    id: "showcase-data-analyst-fresher-11",
    candidateName: "Data Analyst Fresher Benchmark",
    headline: "Data Analyst \u2022 SQL, Python & BI Dashboards",
    targetRole: "Data / ML Engineer",
    experienceLevel: "fresher",
    companyTier: "standard",
    atsScore: 86,
    templateId: "harvard-ocs",
    templateName: "Harvard OCS Authoritative",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Connects SQL/Python analysis to real business hours saved and decision outcomes",
      "Avoids bloated soft-skill lists and keeps technical stack crisp"
    ],
    standoutKeywords: ["SQL", "Python", "Pandas", "Data Visualization", "Statistics", "ETL", "Git"],
    sampleBullets: [
      "Built automated SQL + Python cohort retention reports replacing 6 hours/week of manual spreadsheet reconciliation.",
      "Identified top 3 regional delivery bottlenecks in 250k order records, helping ops cut late dispatches by 18%."
    ],
    redactedResumeText: `Ishita Bansal
Gurugram, India | Data & Business Intelligence Analyst

SUMMARY
Quantitative graduate experienced in SQL data modeling, Python exploratory analysis, and automated stakeholder dashboards.

TECHNICAL SKILLS
SQL (PostgreSQL, MySQL), Python, Pandas, NumPy, Statistics, Data Visualization (Power BI, Recharts), ETL, Excel, Git

EXPERIENCE
Data Analyst Intern | QuickServe | Jan 2026 - Apr 2026
- Automated weekly cohort retention reporting in SQL and Python, saving 6+ hours of manual spreadsheet work weekly.
- Analyzed 250,000+ order logs to pinpoint fulfillment bottlenecks, helping operations reduce late dispatches by 18%.

EDUCATION
B.Tech in Information Technology | 2022 - 2026`,
    createdAt: "2026-08-22T10:00:00.000Z"
  },
  {
    id: "showcase-qa-sdet-mid-12",
    candidateName: "SDET & QA Automation Benchmark",
    headline: "SDET / QA Automation \u2022 Playwright & API Testing",
    targetRole: "Frontend / QA Automation",
    experienceLevel: "mid",
    companyTier: "standard",
    atsScore: 88,
    templateId: "deedy-clean",
    templateName: "Deedy Single-Column Tech",
    sourceLabel: "Role Benchmark Sample",
    isRealProfile: false,
    whyItScoredHigh: [
      "Quantifies flaky test reduction, CI execution speedup, and regression escape rate",
      "Strong overlap with TypeScript, Jest, REST APIs, and Docker CI runners"
    ],
    standoutKeywords: ["TypeScript", "Playwright", "Jest", "REST API", "CI/CD", "Docker", "Git", "Testing"],
    sampleBullets: [
      "Architected parallelized Playwright + TypeScript E2E suite in GitHub Actions, cutting CI test runtime from 34 mins to 8 mins.",
      "Reduced flaky UI test failures by 82% by replacing arbitrary sleeps with deterministic network/API assertions."
    ],
    redactedResumeText: `Pranav Kulkarni
Pune, India | Software Development Engineer in Test (SDET)

SUMMARY
SDET with 3 years building fast, reliable TypeScript/Playwright E2E frameworks, API contract suites, and Dockerized CI pipelines.

TECHNICAL SKILLS
TypeScript, JavaScript, Playwright, Jest, Supertest, REST API, Postman, Docker, GitHub Actions, CI/CD, Git

EXPERIENCE
SDET II | FinBridge | Jun 2024 - Present
- Built a sharded Playwright + TypeScript suite across 110 flows, cutting CI execution time from 34 minutes to 8 minutes.
- Eliminated 82% of flaky test failures by enforcing deterministic API mock fixtures and contract checks.

EDUCATION
B.E. in Computer Science | 2019 - 2023`,
    createdAt: "2026-08-15T10:00:00.000Z"
  }
];

// server/store/db.ts
var EMPTY_DB = {
  users: [],
  sessions: [],
  revokedSessions: [],
  resumes: [],
  analyses: [],
  showcase: [...CURATED_SHOWCASE_RESUMES]
};
var memoryDb = null;
function resolveDbPath() {
  if (process.env.ATS_DB_PATH) {
    return path2.resolve(process.env.ATS_DB_PATH);
  }
  if (process.env.VERCEL) {
    return path2.join("/tmp", "ats-checker-db.json");
  }
  return path2.resolve(process.cwd(), "data", "db.json");
}
function loadDb() {
  if (memoryDb) return memoryDb;
  const dbPath = resolveDbPath();
  try {
    if (fs2.existsSync(dbPath)) {
      const raw = fs2.readFileSync(dbPath, "utf-8");
      const parsed = JSON.parse(raw);
      memoryDb = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        revokedSessions: Array.isArray(parsed.revokedSessions) ? parsed.revokedSessions : [],
        resumes: Array.isArray(parsed.resumes) ? parsed.resumes : [],
        analyses: Array.isArray(parsed.analyses) ? parsed.analyses : [],
        showcase: Array.isArray(parsed.showcase) && parsed.showcase.length > 0 ? parsed.showcase : [...CURATED_SHOWCASE_RESUMES]
      };
      return memoryDb;
    }
  } catch {
  }
  memoryDb = structuredClone(EMPTY_DB);
  return memoryDb;
}
function persistDb() {
  if (!memoryDb || process.env.NODE_ENV === "test") return;
  const dbPath = resolveDbPath();
  try {
    const dir = path2.dirname(dbPath);
    if (!fs2.existsSync(dir)) {
      fs2.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${dbPath}.${crypto2.randomUUID()}.tmp`;
    fs2.writeFileSync(tmpPath, JSON.stringify(memoryDb, null, 2), { mode: 384 });
    fs2.renameSync(tmpPath, dbPath);
  } catch {
  }
}
function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    plan: user.plan
  };
}
var db = {
  findUserByEmail(email) {
    const normalized = email.trim().toLowerCase();
    return loadDb().users.find((u) => u.email.toLowerCase() === normalized);
  },
  findUserById(id) {
    return loadDb().users.find((u) => u.id === id);
  },
  ensureUserFromToken(input) {
    const store = loadDb();
    const existing = store.users.find((u) => u.id === input.id);
    if (existing) return existing;
    const normalizedEmail = (input.email || "").trim().toLowerCase();
    const fallbackName = input.name?.trim() || normalizedEmail.split("@")[0] || "Candidate";
    const user = {
      id: input.id,
      name: fallbackName,
      email: normalizedEmail,
      plan: input.plan || "free",
      passwordHash: "",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.users.push(user);
    persistDb();
    return user;
  },
  createUser(input) {
    const store = loadDb();
    const user = {
      ...input,
      id: crypto2.randomUUID(),
      email: input.email.trim().toLowerCase(),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.users.push(user);
    persistDb();
    return user;
  },
  updateUser(id, patch) {
    const store = loadDb();
    const user = store.users.find((u) => u.id === id);
    if (!user) return void 0;
    if (patch.name !== void 0) user.name = patch.name.trim();
    if (patch.email !== void 0) user.email = patch.email.trim().toLowerCase();
    if (patch.plan !== void 0) user.plan = patch.plan;
    if (patch.passwordHash !== void 0) user.passwordHash = patch.passwordHash;
    persistDb();
    return user;
  },
  createSession(userId, expiresAt) {
    const store = loadDb();
    const now = Date.now();
    store.sessions = store.sessions.filter((s) => s.expiresAt > now);
    const session = {
      sid: crypto2.randomUUID(),
      userId,
      expiresAt
    };
    store.sessions.push(session);
    persistDb();
    return session;
  },
  findValidSession(sid, userId) {
    const now = Date.now();
    return loadDb().sessions.find(
      (s) => s.sid === sid && s.userId === userId && s.expiresAt > now
    );
  },
  invalidateUserSessions(userId) {
    const store = loadDb();
    store.sessions = store.sessions.filter((s) => s.userId !== userId);
    persistDb();
  },
  invalidateSession(sid) {
    const store = loadDb();
    store.sessions = store.sessions.filter((s) => s.sid !== sid);
    const revoked = store.revokedSessions || [];
    if (!revoked.includes(sid)) {
      revoked.push(sid);
      if (revoked.length > 500) {
        revoked.splice(0, revoked.length - 500);
      }
      store.revokedSessions = revoked;
    }
    persistDb();
  },
  isSessionRevoked(sid) {
    return Boolean(loadDb().revokedSessions?.includes(sid));
  },
  listResumesForUser(userId) {
    return loadDb().resumes.filter((r) => r.userId === userId).sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()).map(({ userId: _uid, ...rest }) => rest);
  },
  saveResumeWithAnalysis(resume, analysis) {
    const store = loadDb();
    store.resumes.unshift(resume);
    store.analyses.unshift(analysis);
    persistDb();
  },
  getResumeForUser(resumeId, userId) {
    return loadDb().resumes.find((r) => r.id === resumeId && r.userId === userId);
  },
  getAnalysisForUser(resumeId, userId) {
    const match = loadDb().analyses.find(
      (a) => a.resumeId === resumeId && a.userId === userId
    );
    if (!match) return void 0;
    const { userId: _uid, ...rest } = match;
    return rest;
  },
  deleteResumeForUser(resumeId, userId) {
    const store = loadDb();
    const prevLen = store.resumes.length;
    store.resumes = store.resumes.filter(
      (r) => !(r.id === resumeId && r.userId === userId)
    );
    store.analyses = store.analyses.filter(
      (a) => !(a.resumeId === resumeId && a.userId === userId)
    );
    const deleted = store.resumes.length < prevLen;
    if (deleted) persistDb();
    return deleted;
  },
  listShowcase() {
    return [...loadDb().showcase].sort((a, b) => b.atsScore - a.atsScore);
  },
  addShowcaseResume(entry) {
    const store = loadDb();
    store.showcase = [entry, ...store.showcase.filter((x) => x.id !== entry.id)];
    persistDb();
    return entry;
  },
  resetForTests() {
    memoryDb = structuredClone(EMPTY_DB);
  }
};

// server/middleware/auth.ts
function isHttpsRuntime(req) {
  if (process.env.VERCEL) return true;
  return req?.secure === true || req?.headers["x-forwarded-proto"] === "https";
}
function getSessionCookieName(req) {
  return isHttpsRuntime(req) ? "__Host-ats_session" : "ats_session";
}
function getCsrfCookieName(req) {
  return isHttpsRuntime(req) ? "__Host-ats_csrf" : "ats_csrf";
}
function setSessionCookie(req, res, token) {
  const secure = isHttpsRuntime(req);
  res.cookie(getSessionCookieName(req), token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: getSessionTtlMs()
  });
}
function clearSessionCookie(req, res) {
  const secure = isHttpsRuntime(req);
  res.clearCookie(getSessionCookieName(req), {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/"
  });
}
function issueCsrfToken(req, res) {
  const cookieName = getCsrfCookieName(req);
  const existing = req.cookies?.[cookieName];
  const token = existing && existing.length >= 32 ? existing : crypto3.randomBytes(32).toString("hex");
  res.cookie(cookieName, token, {
    httpOnly: false,
    secure: isHttpsRuntime(req),
    sameSite: "lax",
    path: "/",
    maxAge: getSessionTtlMs()
  });
  return token;
}
function requireCsrf(req, res, next) {
  const safeMethods = /* @__PURE__ */ new Set(["GET", "HEAD", "OPTIONS"]);
  if (safeMethods.has(req.method.toUpperCase())) {
    next();
    return;
  }
  const cookieToken = req.cookies?.[getCsrfCookieName(req)];
  const headerToken = req.get("x-csrf-token");
  if (!cookieToken || !headerToken) {
    res.status(403).json({ error: "Missing CSRF token." });
    return;
  }
  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto3.timingSafeEqual(a, b)) {
    res.status(403).json({ error: "Invalid CSRF token." });
    return;
  }
  next();
}
function requireAuth(req, res, next) {
  const token = req.cookies?.[getSessionCookieName(req)];
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: "Session expired or invalid." });
    return;
  }
  if (db.isSessionRevoked(payload.sid)) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: "Session has been invalidated." });
    return;
  }
  let user = db.findUserById(payload.sub);
  if (!process.env.VERCEL) {
    const activeSession = db.findValidSession(payload.sid, payload.sub);
    if (!activeSession) {
      clearSessionCookie(req, res);
      res.status(401).json({ error: "Session has been invalidated." });
      return;
    }
    if (!user) {
      clearSessionCookie(req, res);
      res.status(401).json({ error: "User account not found." });
      return;
    }
  } else if (!user) {
    user = db.ensureUserFromToken({
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      plan: payload.plan
    });
  }
  req.user = sanitizeUser(user);
  req.sessionId = payload.sid;
  next();
}

// server/routes/auth.ts
import crypto4 from "node:crypto";
import { Router } from "express";

// src/utils/atsEngine.ts
var DEFAULT_ROLE_KEYWORDS = {
  "full stack": [
    "React",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "Express",
    "REST API",
    "SQL",
    "MongoDB",
    "PostgreSQL",
    "Git",
    "Docker",
    "CI/CD",
    "Tailwind CSS",
    "Testing",
    "AWS",
    "Authentication",
    "JWT"
  ],
  frontend: [
    "React",
    "TypeScript",
    "JavaScript",
    "Next.js",
    "Tailwind CSS",
    "HTML5",
    "CSS3",
    "Accessibility",
    "Vite",
    "Webpack",
    "Jest",
    "Performance",
    "Git",
    "State Management",
    "REST API"
  ],
  backend: [
    "Node.js",
    "Express",
    "TypeScript",
    "Python",
    "Java",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Redis",
    "REST API",
    "Microservices",
    "Docker",
    "Kubernetes",
    "AWS",
    "CI/CD",
    "Security",
    "Authentication"
  ],
  data: [
    "Python",
    "SQL",
    "Pandas",
    "NumPy",
    "Machine Learning",
    "Statistics",
    "Data Visualization",
    "ETL",
    "TensorFlow",
    "PyTorch",
    "Spark",
    "AWS"
  ],
  general: [
    "JavaScript",
    "TypeScript",
    "Python",
    "React",
    "Node.js",
    "SQL",
    "Git",
    "REST API",
    "Docker",
    "AWS",
    "CI/CD",
    "Agile",
    "Testing"
  ]
};
var FAANG_BENCHMARK_KEYWORDS = [
  "Data Structures",
  "Algorithms",
  "System Design",
  "Distributed Systems",
  "Scalability",
  "Latency",
  "Unit Testing",
  "CI/CD",
  "Cloud"
];
var ACTION_VERBS = /* @__PURE__ */ new Set([
  "achieved",
  "architected",
  "automated",
  "built",
  "created",
  "cut",
  "decreased",
  "delivered",
  "designed",
  "developed",
  "drove",
  "engineered",
  "enhanced",
  "established",
  "executed",
  "expanded",
  "implemented",
  "improved",
  "increased",
  "integrated",
  "launched",
  "led",
  "migrated",
  "optimized",
  "orchestrated",
  "reduced",
  "refactored",
  "resolved",
  "scaled",
  "shipped",
  "spearheaded",
  "streamlined",
  "tested"
]);
var WEAK_PHRASES = [
  "responsible for",
  "worked on",
  "helped with",
  "assisted in",
  "involved in",
  "tasked with",
  "duties included",
  "participated in"
];
var STOP_WORDS = /* @__PURE__ */ new Set([
  "and",
  "the",
  "for",
  "with",
  "that",
  "this",
  "from",
  "your",
  "will",
  "have",
  "are",
  "our",
  "you",
  "work",
  "experience",
  "years",
  "team",
  "using",
  "able",
  "role",
  "skills",
  "strong",
  "knowledge",
  "good",
  "looking",
  "build",
  "such",
  "including",
  "must",
  "plus",
  "preferred",
  "required",
  "ability",
  "into",
  "more",
  "than",
  "about",
  "other",
  "all",
  "also",
  "well",
  "both",
  "their"
]);
function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}
function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function containsKeyword(normalizedText, keyword) {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return false;
  if (/^[a-z0-9\s]+$/.test(kw)) {
    const pattern = new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i");
    return pattern.test(normalizedText);
  }
  return normalizedText.includes(kw);
}
function extractTargetKeywords(jobDescription, targetRole, companyTier = "standard") {
  const jd = (jobDescription || "").trim();
  if (jd.length >= 25) {
    const knownCatalog = Array.from(
      /* @__PURE__ */ new Set([...Object.values(DEFAULT_ROLE_KEYWORDS).flat(), ...FAANG_BENCHMARK_KEYWORDS])
    );
    const matchedKnown = knownCatalog.filter((kw) => containsKeyword(jd.toLowerCase(), kw));
    const tokenMatches = jd.match(/\b[A-Za-z][A-Za-z0-9.+#/-]{1,24}\b/g) || [];
    const freq = /* @__PURE__ */ new Map();
    for (const raw of tokenMatches) {
      const lower = raw.toLowerCase();
      if (lower.length < 3 || STOP_WORDS.has(lower)) continue;
      if (/^\d+$/.test(lower)) continue;
      const existing = freq.get(lower);
      if (existing) existing.count += 1;
      else freq.set(lower, { label: raw, count: 1 });
    }
    const extracted = Array.from(freq.values()).filter((item) => item.count >= 2 || /[+#./]/.test(item.label) || /^[A-Z]{2,}$/.test(item.label)).sort((a, b) => b.count - a.count).map((item) => item.label);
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
  const role = (targetRole || "").toLowerCase();
  let base = DEFAULT_ROLE_KEYWORDS["full stack"];
  if (role.includes("front")) base = DEFAULT_ROLE_KEYWORDS.frontend;
  else if (role.includes("back")) base = DEFAULT_ROLE_KEYWORDS.backend;
  else if (role.includes("data") || role.includes("ml") || role.includes("ai")) {
    base = DEFAULT_ROLE_KEYWORDS.data;
  }
  if (companyTier === "faang") {
    const merged = [...base];
    for (const kw of ["Data Structures", "Algorithms", "System Design", "Scalability", "Testing"]) {
      if (!merged.some((k) => k.toLowerCase() === kw.toLowerCase())) {
        merged.push(kw);
      }
    }
    return merged;
  }
  return base;
}
function detectSections(text) {
  const checks = [
    ["Summary", /\b(summary|objective|profile|about)\b/i],
    ["Experience", /\b(experience|employment|internship|work history)\b/i],
    ["Projects", /\b(projects|portfolio)\b/i],
    ["Skills", /\b(skills|technologies|tech stack|competencies)\b/i],
    ["Education", /\b(education|academic|university|college|b\.?tech|bachelor|master)\b/i],
    ["Certifications", /\b(certifications?|licenses?|awards?|achievements?|leadership)\b/i]
  ];
  return checks.filter(([, re]) => re.test(text)).map(([name]) => name);
}
function extractBullets(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 15 && l.length < 320);
  const bulletLines = lines.filter((l) => /^([•\-–—*]|\d+[.)])\s+/.test(l));
  if (bulletLines.length >= 3) {
    return bulletLines.map((l) => l.replace(/^([•\-–—*]|\d+[.)])\s+/, "").trim());
  }
  return lines.filter((l) => l.split(/\s+/).length >= 6).slice(0, 18);
}
function hasQuantifiedMetric(bullet) {
  const withoutYears = bullet.replace(/\b(19|20)\d{2}\b/g, "");
  return /(\d+%|\$\d+|\d+\+|\b\d+(?:\.\d+)?x\b|\b\d+(?:\.\d+)?\s*(?:ms|s|sec|users|req|k|m)\b|\b\d{1,4}\b)/i.test(
    withoutYears
  );
}
function buildPassVerdict(params) {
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
    totalBullets
  } = params;
  const threshold = companyTier === "faang" ? 80 : experienceLevel === "fresher" ? 70 : 75;
  const [minWords, maxWords] = experienceLevel === "fresher" ? [220, 680] : experienceLevel === "mid" ? [280, 850] : [360, 1150];
  const requiredSections = experienceLevel === "fresher" ? ["Skills", "Education"] : ["Experience", "Skills", "Education"];
  const hasCoreSections = requiredSections.every((s) => sectionsDetected.includes(s)) && (sectionsDetected.includes("Experience") || sectionsDetected.includes("Projects"));
  const minQuantifiedTarget = companyTier === "faang" ? Math.max(2, Math.ceil(totalBullets * 0.55)) : experienceLevel === "fresher" ? Math.max(1, Math.ceil(totalBullets * 0.35)) : Math.max(2, Math.ceil(totalBullets * 0.45));
  const checklist = [
    {
      label: "Parseable Contact & Links",
      passed: hasContact,
      detail: hasContact ? "Email, phone, and profile links detected." : "Missing parseable email, phone, or GitHub/LinkedIn link."
    },
    {
      label: `ATS Length (${minWords}\u2013${maxWords} words for ${experienceLevel})`,
      passed: wordCount >= minWords && wordCount <= maxWords,
      detail: `${wordCount} words detected.`
    },
    {
      label: "Core Section Headings",
      passed: hasCoreSections,
      detail: `Detected: ${sectionsDetected.join(", ") || "None"}.`
    },
    {
      label: `Keyword Alignment (${companyTier === "faang" ? "65%+" : "55%+"} target)`,
      passed: keywordMatch >= (companyTier === "faang" ? 65 : 55),
      detail: `${keywordMatch}% keyword match rate.`
    },
    {
      label: companyTier === "faang" ? "FAANG XYZ Impact Metrics" : "Quantified Achievements",
      passed: quantifiedCount >= minQuantifiedTarget,
      detail: `${quantifiedCount} of ${totalBullets} bullets show measurable impact (target ${minQuantifiedTarget}+).`
    },
    {
      label: "ATS Structure Score",
      passed: formattingScore >= 70,
      detail: `Formatting score is ${formattingScore}%.`
    }
  ];
  const criticalFails = checklist.filter((c) => !c.passed).length;
  const willPass = overallScore >= threshold && criticalFails <= 1;
  if (willPass) {
    return {
      status: "strong_pass",
      label: companyTier === "faang" ? "Strong Pass (FAANG-Ready)" : `Strong Pass (${experienceLevel === "fresher" ? "Fresher" : experienceLevel === "mid" ? "Mid-Level" : "Senior"})`,
      threshold,
      willPass: true,
      summary: `Scores ${overallScore}% against the ${threshold}% ${companyTier === "faang" ? "FAANG" : experienceLevel} benchmark with strong structure and impact.`,
      checklist
    };
  }
  if (overallScore >= threshold - 12) {
    return {
      status: "borderline",
      label: "Borderline \u2014 Fix High-Priority Gaps",
      threshold,
      willPass: false,
      summary: `Scores ${overallScore}% (target ${threshold}%+). Addressing the ${criticalFails} failed check(s) below should push this past screening.`,
      checklist
    };
  }
  return {
    status: "needs_revision",
    label: "Likely Filtered Out \u2014 Needs Revision",
    threshold,
    willPass: false,
    summary: `Scores ${overallScore}% (target ${threshold}%+). Apply the AI fix suggestions or rebuild using an ATS-safe template before applying.`,
    checklist
  };
}
function runDeterministicAtsAnalysis(params) {
  const {
    resumeId,
    fileName,
    resumeText,
    jobDescription,
    targetRole,
    experienceLevel = "fresher",
    companyTier = "standard"
  } = params;
  const cleanText = resumeText.replace(/\s+/g, " ").trim();
  const normalized = cleanText.toLowerCase();
  const words = cleanText ? cleanText.split(/\s+/) : [];
  const wordCount = words.length;
  const targetKeywords = extractTargetKeywords(jobDescription, targetRole, companyTier);
  const found = [];
  const missing = [];
  for (const kw of targetKeywords) {
    if (containsKeyword(normalized, kw)) found.push(kw);
    else missing.push(kw);
  }
  const matchPercentage = targetKeywords.length > 0 ? clamp(found.length / targetKeywords.length * 100) : 0;
  const sectionsDetected = detectSections(resumeText);
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(resumeText);
  const hasLinks = /(github\.com|linkedin\.com|https?:\/\/)/i.test(resumeText);
  const hasConsistentDates = /\b(20\d{2}|19\d{2}|present|expected)\b/i.test(resumeText);
  const [optMinWords, optMaxWords] = experienceLevel === "fresher" ? [220, 680] : experienceLevel === "mid" ? [280, 850] : [360, 1150];
  let formattingScore = companyTier === "faang" ? 34 : 40;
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
    const firstWord = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") || "";
    return ACTION_VERBS.has(firstWord);
  });
  const weakBulletPoints = bullets.filter((b) => {
    const lower = b.toLowerCase();
    const hasWeakPhrase = WEAK_PHRASES.some((phrase) => lower.includes(phrase));
    const hasMetric = hasQuantifiedMetric(b);
    const firstWord = lower.split(/\s+/)[0]?.replace(/[^a-z]/g, "") || "";
    const hasActionVerb = ACTION_VERBS.has(firstWord);
    return hasWeakPhrase || (companyTier === "faang" ? !hasMetric || !hasActionVerb : !hasMetric && !hasActionVerb);
  }).slice(0, 6);
  const bulletCount = Math.max(bullets.length, 1);
  const metricRatio = quantifiedBullets.length / bulletCount;
  const verbRatio = strongVerbBullets.length / bulletCount;
  const hasExperienceSection = sectionsDetected.includes("Experience");
  const hasProjectsSection = sectionsDetected.includes("Projects");
  const expBase = experienceLevel === "fresher" ? hasExperienceSection || hasProjectsSection ? 44 : 18 : hasExperienceSection ? 42 : hasProjectsSection ? 26 : 15;
  const metricWeight = companyTier === "faang" ? 38 : 34;
  const verbWeight = companyTier === "faang" ? 22 : 24;
  const experienceScore = clamp(expBase + metricRatio * metricWeight + verbRatio * verbWeight);
  const hasSkillsSection = sectionsDetected.includes("Skills");
  const skillsScore = clamp((hasSkillsSection ? 32 : 14) + matchPercentage * 0.68);
  const hasEducationSection = sectionsDetected.includes("Education");
  const hasDegreeKeywords = /\b(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?s\.?|bachelor|master|computer science|engineering|university|institute|gpa|cgpa)\b/i.test(
    resumeText
  );
  const educationScore = clamp(
    (hasEducationSection ? 55 : 25) + (hasDegreeKeywords ? 35 : 0) + (sectionsDetected.includes("Certifications") ? 10 : 0)
  );
  const keywordMatchScore = clamp(matchPercentage);
  const weights = experienceLevel === "fresher" ? { kw: 0.3, fmt: 0.22, skills: 0.2, exp: 0.16, edu: 0.12 } : experienceLevel === "mid" ? { kw: 0.34, fmt: 0.2, skills: 0.18, exp: 0.22, edu: 0.06 } : { kw: 0.32, fmt: 0.18, skills: 0.16, exp: 0.29, edu: 0.05 };
  const overallScore = clamp(
    keywordMatchScore * weights.kw + formattingScore * weights.fmt + skillsScore * weights.skills + experienceScore * weights.exp + educationScore * weights.edu
  );
  const suggestions = [];
  let sid = 1;
  if (missing.length > 0) {
    suggestions.push({
      id: String(sid++),
      type: "missing_keyword",
      category: "Keywords & Skills",
      title: `Add ${Math.min(5, missing.length)} Missing Target Keywords`,
      description: `Missing relevant terms${targetRole ? ` for ${targetRole}` : ""}: ${missing.slice(0, 6).join(", ")}. Place authentic ones in your Skills section and inside project/work bullets.`,
      priority: matchPercentage < 65 ? "high" : "medium"
    });
  }
  if (companyTier === "faang" && quantifiedBullets.length < Math.ceil(bullets.length * 0.55)) {
    suggestions.push({
      id: String(sid++),
      type: "weak_bullet",
      category: "FAANG XYZ Impact",
      title: "Apply Google XYZ Formula to Bullets",
      description: `FAANG screeners expect measurable scale in most bullets ("Accomplished [X] as measured by [Y], by doing [Z]"). Only ${quantifiedBullets.length} of ${bullets.length} bullets show clear numbers.`,
      priority: "high"
    });
  } else if (quantifiedBullets.length < Math.ceil(bullets.length * 0.4)) {
    suggestions.push({
      id: String(sid++),
      type: "weak_bullet",
      category: "Experience Impact",
      title: "Quantify More Bullet Achievements",
      description: `Only ${quantifiedBullets.length} of ${bullets.length || 0} bullets include measurable metrics. Add numbers like latency reduction, user count, throughput, or test coverage.`,
      priority: "high"
    });
  }
  if (weakBulletPoints.length > 0) {
    suggestions.push({
      id: String(sid++),
      type: "weak_bullet",
      category: "Action Verbs",
      title: "Replace Passive Framing with Strong Action Verbs",
      description: 'Start bullets with concrete verbs (Architected, Engineered, Optimized, Automated) rather than "Responsible for" or "Worked on".',
      priority: "high"
    });
  }
  if (!hasEmail || !hasPhone || !hasLinks) {
    const missingContact = [
      !hasEmail && "email address",
      !hasPhone && "phone number",
      !hasLinks && "GitHub/LinkedIn URL"
    ].filter(Boolean);
    suggestions.push({
      id: String(sid++),
      type: "improvement",
      category: "Contact Header",
      title: "Complete ATS-Readable Contact Information",
      description: `Could not parse: ${missingContact.join(", ")}. Keep contact text as plain text at the top rather than inside icons or images.`,
      priority: "medium"
    });
  }
  if (wordCount < optMinWords || wordCount > optMaxWords) {
    suggestions.push({
      id: String(sid++),
      type: "improvement",
      category: "Length Calibration",
      title: wordCount < optMinWords ? `Expand Content for ${experienceLevel === "fresher" ? "Fresher" : experienceLevel} Role` : "Tighten Resume Length for ATS Scan",
      description: wordCount < optMinWords ? `Detected ${wordCount} words. Target ${optMinWords}\u2013${optMaxWords} concise words for a ${experienceLevel} profile.` : `Detected ${wordCount} words. Trim repetitive bullets to stay within ${optMinWords}\u2013${optMaxWords} words.`,
      priority: "medium"
    });
  }
  if (experienceLevel === "fresher" && !hasProjectsSection) {
    suggestions.push({
      id: String(sid++),
      type: "improvement",
      category: "Fresher Profile",
      title: "Add a Dedicated Technical Projects Section",
      description: "For fresher/new-grad roles, a strong Projects section with deployed links and metrics carries major screening weight alongside Education.",
      priority: "high"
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
    totalBullets: bullets.length
  });
  return {
    id: `analysis-${resumeId}`,
    resumeId,
    fileName,
    targetRole: targetRole?.trim() || void 0,
    experienceLevel,
    companyTier,
    analysisSource: "heuristic",
    summary: `Evaluated for ${experienceLevel} (${companyTier === "faang" ? "FAANG / Big Tech" : "Standard"}) \u2022 ${wordCount} words across ${sectionsDetected.length} sections \u2022 Matched ${found.length}/${targetKeywords.length} keywords.`,
    wordCount,
    sectionsDetected,
    extractedText: resumeText.slice(0, 25e3),
    extractedTextSnippet: resumeText.slice(0, 2500),
    scores: {
      overall: overallScore,
      keywordMatch: keywordMatchScore,
      formatting: formattingScore,
      skills: skillsScore,
      experience: experienceScore,
      education: educationScore
    },
    keywords: {
      found,
      missing,
      matchPercentage
    },
    suggestions,
    weakBulletPoints,
    passVerdict,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function generateResumeFixReply(params) {
  const { question, analysis } = params;
  const q = question.toLowerCase();
  if (!analysis) {
    return [
      "Upload or paste a resume first, or open any template in the Resume Builder!",
      "Once analyzed, I can rewrite your weak bullets using the Google XYZ formula, place missing keywords naturally, and check FAANG / Fresher pass readiness."
    ].join("\n\n");
  }
  const weak = analysis.weakBulletPoints;
  const missing = analysis.keywords.missing;
  const verdict = analysis.passVerdict;
  if (q.includes("bullet") || q.includes("rewrite") || q.includes("xyz") || q.includes("weak")) {
    if (weak.length === 0) {
      return 'Good news: no glaring passive bullets were flagged! To push even higher (especially for FAANG), verify every top bullet follows: "Accomplished [X] as measured by [Y% or latency/users], by doing [Z tech stack]".';
    }
    const examples = weak.slice(0, 3).map((b, i) => {
      const cleaned = b.replace(/^(responsible for|worked on|helped with|assisted in)\s+/i, "");
      return `${i + 1}. Original: "${b}"
   Fix (XYZ): "Engineered ${cleaned.charAt(0).toLowerCase() + cleaned.slice(1).replace(/\.$/, "")}, reducing latency by [X%] / serving [N+] users using [${analysis.keywords.found.slice(0, 2).join(", ") || "TypeScript, Node.js"}]."`;
    });
    return `Here are concrete rewrites for your flagged bullets:

${examples.join("\n\n")}

Replace the bracketed placeholders with your real metrics, then update them in the Resume Builder.`;
  }
  if (q.includes("keyword") || q.includes("missing") || q.includes("skill")) {
    if (missing.length === 0) {
      return `You matched 100% of the target keywords (${analysis.keywords.found.join(", ")})! Focus next on quantifying your experience bullets and verifying clean 1-page layout.`;
    }
    const topMissing = missing.slice(0, 6);
    return `Top missing keywords to add (only if you genuinely have them):
\u2022 ${topMissing.join("\n\u2022 ")}

Where to place them:
1. Group them inside Technical Skills (e.g., "Cloud & DevOps: ${topMissing.slice(0, 3).join(", ")}").
2. Mention 1\u20132 of them directly in an Experience or Project bullet showing *how* you used them.`;
  }
  if (q.includes("pass") || q.includes("faang") || q.includes("fresher") || q.includes("score") || q.includes("80")) {
    const failed = verdict?.checklist.filter((c) => !c.passed) || [];
    const topFixes = analysis.suggestions.slice(0, 3).map((s, i) => `${i + 1}. [${s.priority.toUpperCase()}] ${s.title}: ${s.description}`);
    return [
      `Current Score: ${analysis.scores.overall}% (${verdict?.label || "Assessed"}).`,
      failed.length > 0 ? `Failed Checks:
${failed.map((f) => `\u2022 ${f.label}: ${f.detail}`).join("\n")}` : "All core checklist items passed!",
      topFixes.length > 0 ? `Fastest Fixes:
${topFixes.join("\n")}` : ""
    ].filter(Boolean).join("\n\n");
  }
  if (q.includes("summary") || q.includes("bio")) {
    const role = analysis.targetRole || "Software Engineer";
    const levelLabel = analysis.experienceLevel === "senior" ? "Senior" : analysis.experienceLevel === "mid" ? "Mid-Level" : "Computer Science Undergraduate / Entry-Level";
    const skills = analysis.keywords.found.slice(0, 5).join(", ") || "React, TypeScript, Node.js, SQL";
    return `Here is an ATS-friendly Summary tailored for ${role}:

"${levelLabel} ${role} specializing in ${skills}. Proven track record building scalable, tested applications with measurable performance and reliability gains. Seeking to deliver high-impact engineering outcomes."`;
  }
  const priorityOne = analysis.suggestions[0];
  return [
    `Your resume scored ${analysis.scores.overall}% (Keywords ${analysis.scores.keywordMatch}%, Formatting ${analysis.scores.formatting}%, Experience ${analysis.scores.experience}%).`,
    priorityOne ? `Top priority right now \u2014 ${priorityOne.title}: ${priorityOne.description}` : "Your baseline looks solid!",
    missing.length > 0 ? `Quick win: weave in ${missing.slice(0, 4).join(", ")} where truthful, or ask me to "rewrite my weak bullets" or "write a stronger summary".` : 'Ask me to "rewrite my weak bullets", "check FAANG readiness", or "write a summary".'
  ].join("\n\n");
}

// server/routes/auth.ts
var EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
var SAMPLE_DEMO_RESUME = `Shubhanshu Kumar Arya
Ghaziabad, India | +91 7307959612 | shubhanshu.kumar.work@gmail.com | github.com/shubhanshukumarwork-gif | linkedin.com/in/shubhanshu-kumar-arya

SUMMARY
Computer Science undergraduate building full-stack web applications with React.js, TypeScript, Node.js, Express.js, MongoDB, and MySQL.

TECHNICAL SKILLS
Languages: TypeScript, JavaScript, C++, SQL, HTML5, CSS3
Frontend: React.js, Next.js, Tailwind CSS, Vite, Recharts
Backend: Node.js, Express.js, REST APIs, JWT Authentication, MongoDB, MySQL
Tools: Git, GitHub, Jest, Postman

EXPERIENCE
Web Development Intern | Wemizy | Feb 2026 - Apr 2026
- Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual lookup effort for staff.
- Resolved 25+ UI, integration, and slow-loading defects across core pages, adding Jest unit tests to keep production workflows stable.
- Worked on various sprint tasks and helped team with code reviews.

PROJECTS
ATSChecker - Resume Optimizer
- Built a full-stack analyzer supporting PDF/DOCX uploads, authentication, and structured ATS scoring with React, TypeScript, Express, and Gemini API.

EDUCATION
B.Tech in Computer Science | KIET Group of Institutions | 2023 - May 2027`;
function createAuthenticatedSession(req, res, user) {
  const session = db.createSession(user.id, Date.now() + getSessionTtlMs());
  const token = signSessionToken(user.id, session.sid, user.email, user.name, user.plan);
  setSessionCookie(req, res, token);
}
function createAuthRouter() {
  const router = Router();
  router.get("/csrf", (req, res) => {
    const csrfToken = issueCsrfToken(req, res);
    res.setHeader("Cache-Control", "no-store");
    res.json({ csrfToken });
  });
  router.post("/signup", async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const trimmedName = typeof name === "string" ? name.trim() : "";
      const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
      if (trimmedName.length < 2 || trimmedName.length > 80) {
        res.status(400).json({ error: "Name must be between 2 and 80 characters." });
        return;
      }
      if (!EMAIL_REGEX.test(trimmedEmail)) {
        res.status(400).json({ error: "Please provide a valid email address." });
        return;
      }
      const passwordError = validatePasswordStrength(password || "");
      if (passwordError) {
        res.status(400).json({ error: passwordError });
        return;
      }
      if (db.findUserByEmail(trimmedEmail)) {
        res.status(409).json({ error: "An account with this email already exists." });
        return;
      }
      const passwordHash = await hashPassword(password);
      const user = db.createUser({
        name: trimmedName,
        email: trimmedEmail,
        plan: "free",
        passwordHash
      });
      createAuthenticatedSession(req, res, user);
      res.status(201).json({ user: sanitizeUser(user) });
    } catch (err) {
      console.error("[auth/signup] error:", err.message);
      res.status(500).json({ error: "Unable to create account right now." });
    }
  });
  router.post("/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
      if (!EMAIL_REGEX.test(normalizedEmail) || typeof password !== "string" || !password) {
        res.status(400).json({ error: "Email and password are required." });
        return;
      }
      const user = db.findUserByEmail(normalizedEmail);
      if (!user || !await verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }
      createAuthenticatedSession(req, res, user);
      res.json({ user: sanitizeUser(user) });
    } catch (err) {
      console.error("[auth/login] error:", err.message);
      res.status(500).json({ error: "Unable to sign in right now." });
    }
  });
  router.post("/demo", async (req, res) => {
    try {
      const demoEmail = "demo@atschecker.app";
      let demoUser = db.findUserByEmail(demoEmail);
      if (!demoUser) {
        const randomPassword = crypto4.randomBytes(24).toString("hex");
        const passwordHash = await hashPassword(randomPassword);
        demoUser = db.createUser({
          name: "Demo Candidate",
          email: demoEmail,
          plan: "pro",
          passwordHash
        });
      }
      const existingResumes = db.listResumesForUser(demoUser.id);
      if (existingResumes.length === 0) {
        const resumeId = crypto4.randomUUID();
        const analysis = runDeterministicAtsAnalysis({
          resumeId,
          fileName: "Sample_FullStack_Resume.pdf",
          resumeText: SAMPLE_DEMO_RESUME,
          targetRole: "Full Stack Developer"
        });
        db.saveResumeWithAnalysis(
          {
            id: resumeId,
            userId: demoUser.id,
            fileName: "Sample_FullStack_Resume.pdf",
            uploadDate: analysis.createdAt,
            atsScore: analysis.scores.overall,
            status: "completed",
            targetRole: "Full Stack Developer",
            analysisSource: analysis.analysisSource
          },
          { ...analysis, userId: demoUser.id }
        );
      }
      createAuthenticatedSession(req, res, demoUser);
      res.json({ user: sanitizeUser(demoUser) });
    } catch (err) {
      console.error("[auth/demo] error:", err.message);
      res.status(500).json({ error: "Unable to start demo session." });
    }
  });
  router.post("/logout", (req, res) => {
    const cookieHeaderToken = req.cookies?.[getSessionCookieName(req)];
    if (typeof cookieHeaderToken === "string") {
      try {
        const parts = cookieHeaderToken.split(".");
        if (parts[1]) {
          const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
          if (payload.sid) db.invalidateSession(payload.sid);
        }
      } catch {
      }
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });
  router.get("/me", requireAuth, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({ user: req.user });
  });
  router.patch("/profile", requireAuth, (req, res) => {
    const { name, email, plan } = req.body;
    const patch = {};
    if (name !== void 0) {
      const trimmed = name.trim();
      if (trimmed.length < 2 || trimmed.length > 80) {
        res.status(400).json({ error: "Name must be between 2 and 80 characters." });
        return;
      }
      patch.name = trimmed;
    }
    if (email !== void 0) {
      const normalized = email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalized)) {
        res.status(400).json({ error: "Invalid email address." });
        return;
      }
      const existing = db.findUserByEmail(normalized);
      if (existing && existing.id !== req.user.id) {
        res.status(409).json({ error: "Email is already in use by another account." });
        return;
      }
      patch.email = normalized;
    }
    if (plan !== void 0) {
      if (!["free", "pro", "enterprise"].includes(plan)) {
        res.status(400).json({ error: "Invalid plan selection." });
        return;
      }
      patch.plan = plan;
    }
    const updated = db.updateUser(req.user.id, patch);
    if (!updated) {
      res.status(404).json({ error: "User not found." });
      return;
    }
    if (req.sessionId) {
      const refreshedToken = signSessionToken(
        updated.id,
        req.sessionId,
        updated.email,
        updated.name,
        updated.plan
      );
      setSessionCookie(req, res, refreshedToken);
    }
    res.json({ user: sanitizeUser(updated) });
  });
  router.post("/change-password", requireAuth, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = db.findUserById(req.user.id);
      if (!user) {
        res.status(404).json({ error: "User not found." });
        return;
      }
      if (!currentPassword || !await verifyPassword(currentPassword, user.passwordHash)) {
        res.status(401).json({ error: "Current password is incorrect." });
        return;
      }
      const passwordError = validatePasswordStrength(newPassword || "");
      if (passwordError) {
        res.status(400).json({ error: passwordError });
        return;
      }
      const passwordHash = await hashPassword(newPassword);
      db.updateUser(user.id, { passwordHash });
      db.invalidateUserSessions(user.id);
      createAuthenticatedSession(req, res, user);
      res.json({ ok: true });
    } catch (err) {
      console.error("[auth/change-password] error:", err.message);
      res.status(500).json({ error: "Unable to update password right now." });
    }
  });
  router.post("/forgot-password", (req, res) => {
    const { email } = req.body;
    const normalized = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!EMAIL_REGEX.test(normalized)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    res.json({
      ok: true,
      message: "If an account matches that email, password reset instructions have been queued."
    });
  });
  return router;
}

// server/routes/resumes.ts
import crypto5 from "node:crypto";
import path4 from "node:path";
import { Router as Router2 } from "express";
import multer from "multer";

// server/utils/fileParser.ts
import path3 from "node:path";
import JSZip from "jszip";
var MAX_RESUME_BYTES = 5 * 1024 * 1024;
var MAX_DOCX_UNCOMPRESSED_BYTES = 20 * 1024 * 1024;
var FileValidationError = class extends Error {
  statusCode;
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "FileValidationError";
    this.statusCode = statusCode;
  }
};
function sanitizeDisplayFileName(originalName) {
  const base = path3.basename(originalName || "resume.pdf").replace(/[\u0000-\u001f\u007f]/g, "");
  return base.slice(0, 180) || "resume.pdf";
}
function hasPdfMagicBytes(buffer) {
  const header = buffer.subarray(0, 1024).toString("latin1");
  return header.includes("%PDF-");
}
function hasZipMagicBytes(buffer) {
  return buffer.length >= 4 && buffer[0] === 80 && buffer[1] === 75 && (buffer[2] === 3 || buffer[2] === 5 || buffer[2] === 7) && (buffer[3] === 4 || buffer[3] === 6 || buffer[3] === 8);
}
function decodeXmlEntities(xmlText) {
  return xmlText.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, dec) => {
    const code = Number.parseInt(dec, 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : "";
  });
}
function extractTextFromSafeDocxXml(xml) {
  if (/<!DOCTYPE|<!ENTITY|<xi:include/i.test(xml)) {
    throw new FileValidationError("Unsafe XML directives detected inside DOCX archive.", 400);
  }
  const withBreaks = xml.replace(/<\/w:p>/g, "\n").replace(/<w:br\b[^>]*\/>/g, "\n").replace(/<w:tab\b[^>]*\/>/g, " ");
  const textRuns = [];
  const tagStrip = withBreaks.replace(/<[^>]+>/g, "");
  for (const line of tagStrip.split("\n")) {
    const cleaned = decodeXmlEntities(line).replace(/\s+/g, " ").trim();
    if (cleaned) textRuns.push(cleaned);
  }
  return textRuns.join("\n");
}
async function extractDocxText(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const entryNames = Object.keys(zip.files);
  if (!entryNames.includes("word/document.xml")) {
    throw new FileValidationError("Invalid DOCX file: missing word/document.xml.", 400);
  }
  let totalUncompressed = 0;
  for (const name of entryNames) {
    if (name.includes("..") || path3.isAbsolute(name) || name.includes("\\")) {
      throw new FileValidationError("Invalid archive entry path inside DOCX.", 400);
    }
    const entry = zip.files[name];
    if (!entry.dir && /\.(xml|rels)$/i.test(name)) {
      const content = await entry.async("string");
      totalUncompressed += Buffer.byteLength(content, "utf8");
      if (totalUncompressed > MAX_DOCX_UNCOMPRESSED_BYTES) {
        throw new FileValidationError("DOCX archive exceeds safe uncompressed size limit.", 400);
      }
      if (/<!DOCTYPE|<!ENTITY|<xi:include/i.test(content)) {
        throw new FileValidationError("Unsafe XML directives detected in DOCX file.", 400);
      }
    }
  }
  const targetXmlPaths = entryNames.filter(
    (name) => /^word\/(document|header\d+|footer\d+)\.xml$/i.test(name)
  );
  const sections = [];
  for (const xmlPath of targetXmlPaths) {
    const xml = await zip.files[xmlPath].async("string");
    const extracted = extractTextFromSafeDocxXml(xml);
    if (extracted) sections.push(extracted);
  }
  const combined = sections.join("\n").trim();
  if (!combined) {
    throw new FileValidationError("Could not extract readable text from DOCX file.", 400);
  }
  return combined;
}
async function extractPdfText(buffer) {
  const { extractText } = await import("unpdf");
  const uint8 = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const result = await extractText(uint8, { mergePages: true });
  const text = (Array.isArray(result.text) ? result.text.join("\n") : result.text || "").trim();
  if (!text) {
    throw new FileValidationError(
      "Could not extract selectable text from this PDF. Please upload a text-based PDF or DOCX.",
      400
    );
  }
  return text;
}
async function parseResumeBuffer(buffer, originalFileName) {
  if (!buffer || buffer.length === 0) {
    throw new FileValidationError("Uploaded file is empty.", 400);
  }
  if (buffer.length > MAX_RESUME_BYTES) {
    throw new FileValidationError("File exceeds the 5MB upload limit.", 400);
  }
  const fileName = sanitizeDisplayFileName(originalFileName);
  const ext = path3.extname(fileName).toLowerCase();
  if (ext === ".pdf") {
    if (!hasPdfMagicBytes(buffer)) {
      throw new FileValidationError("File content does not match a valid PDF header.", 400);
    }
    const text = await extractPdfText(buffer);
    return { fileName, fileType: "pdf", text };
  }
  if (ext === ".docx") {
    if (!hasZipMagicBytes(buffer)) {
      throw new FileValidationError("File content does not match a valid DOCX archive.", 400);
    }
    const text = await extractDocxText(buffer);
    return { fileName, fileType: "docx", text };
  }
  throw new FileValidationError("Unsupported file format. Only PDF and DOCX files are allowed.", 400);
}

// server/services/atsAnalyzer.ts
import { GoogleGenAI } from "@google/genai";
var GEMINI_TIMEOUT_MS = 4500;
var ATS_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    scores: {
      type: "object",
      properties: {
        overall: { type: "number" },
        keywordMatch: { type: "number" },
        formatting: { type: "number" },
        skills: { type: "number" },
        experience: { type: "number" },
        education: { type: "number" }
      },
      required: ["overall", "keywordMatch", "formatting", "skills", "experience", "education"]
    },
    keywords: {
      type: "object",
      properties: {
        found: { type: "array", items: { type: "string" } },
        missing: { type: "array", items: { type: "string" } },
        matchPercentage: { type: "number" }
      },
      required: ["found", "missing", "matchPercentage"]
    },
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["missing_keyword", "weak_bullet", "improvement"] },
          category: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] }
        },
        required: ["type", "category", "title", "description", "priority"]
      }
    },
    weakBulletPoints: { type: "array", items: { type: "string" } }
  },
  required: ["summary", "scores", "keywords", "suggestions", "weakBulletPoints"]
};
function clampScore(value, fallback) {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}
async function analyzeResumeContent(params) {
  const baseline = runDeterministicAtsAnalysis(params);
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return baseline;
  }
  try {
    const ai = new GoogleGenAI({ apiKey });
    const truncatedResume = params.resumeText.slice(0, 14e3);
    const truncatedJd = (params.jobDescription || "").trim().slice(0, 4e3);
    const prompt = [
      "You are an expert ATS (Applicant Tracking System) analyzer and technical recruiter.",
      "Evaluate the resume strictly without inventing facts not present in the resume text.",
      `Experience Level: ${params.experienceLevel || "fresher"}`,
      `Target Company Tier: ${params.companyTier === "faang" ? "FAANG / Big Tech (strict Google XYZ metrics, CS fundamentals, 1-page density)" : "Standard Industry"}`,
      params.targetRole ? `Target Role: ${params.targetRole}` : "",
      truncatedJd ? `Target Job Description:
${truncatedJd}` : "",
      `Resume Text:
${truncatedResume}`
    ].filter(Boolean).join("\n\n");
    const interactionPromise = ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: ATS_RESPONSE_SCHEMA
      }
    });
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Gemini analysis timeout")), GEMINI_TIMEOUT_MS);
    });
    const response = await Promise.race([interactionPromise, timeoutPromise]);
    const rawJson = response.output_text;
    if (!rawJson) {
      return baseline;
    }
    const parsed = JSON.parse(rawJson);
    if (!parsed?.scores || !parsed?.keywords || !Array.isArray(parsed?.suggestions)) {
      return baseline;
    }
    return {
      ...baseline,
      analysisSource: "gemini",
      summary: typeof parsed.summary === "string" && parsed.summary.trim() ? parsed.summary.trim() : baseline.summary,
      scores: {
        overall: clampScore(parsed.scores.overall, baseline.scores.overall),
        keywordMatch: clampScore(parsed.scores.keywordMatch, baseline.scores.keywordMatch),
        formatting: clampScore(parsed.scores.formatting, baseline.scores.formatting),
        skills: clampScore(parsed.scores.skills, baseline.scores.skills),
        experience: clampScore(parsed.scores.experience, baseline.scores.experience),
        education: clampScore(parsed.scores.education, baseline.scores.education)
      },
      keywords: {
        found: Array.isArray(parsed.keywords.found) ? parsed.keywords.found.slice(0, 25).map(String) : baseline.keywords.found,
        missing: Array.isArray(parsed.keywords.missing) ? parsed.keywords.missing.slice(0, 25).map(String) : baseline.keywords.missing,
        matchPercentage: clampScore(
          parsed.keywords.matchPercentage,
          baseline.keywords.matchPercentage
        )
      },
      suggestions: parsed.suggestions.slice(0, 8).map((s, idx) => ({
        id: String(idx + 1),
        type: s.type === "missing_keyword" || s.type === "weak_bullet" || s.type === "improvement" ? s.type : "improvement",
        category: String(s.category || "General"),
        title: String(s.title || "Suggestion"),
        description: String(s.description || ""),
        priority: s.priority === "high" || s.priority === "medium" || s.priority === "low" ? s.priority : "medium"
      })),
      weakBulletPoints: Array.isArray(parsed.weakBulletPoints) ? parsed.weakBulletPoints.slice(0, 6).map(String) : baseline.weakBulletPoints
    };
  } catch (err) {
    console.warn("[atsAnalyzer] Gemini fallback to deterministic engine:", err.message);
    return baseline;
  }
}
async function generateResumeChatAnswer(params) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return {
      reply: generateResumeFixReply(params),
      source: "assistant"
    };
  }
  try {
    const ai = new GoogleGenAI({ apiKey });
    const context = params.analysis ? JSON.stringify({
      scores: params.analysis.scores,
      experienceLevel: params.analysis.experienceLevel,
      companyTier: params.analysis.companyTier,
      targetRole: params.analysis.targetRole,
      foundKeywords: params.analysis.keywords.found,
      missingKeywords: params.analysis.keywords.missing,
      weakBulletPoints: params.analysis.weakBulletPoints,
      suggestions: params.analysis.suggestions
    }) : "No resume analyzed yet.";
    const prompt = [
      "You are a concise, helpful, 100% free ATS Resume Fix Assistant.",
      "Help the user fix their actual resume mistakes using Google XYZ bullet formatting and truthful keyword placement.",
      `Resume Analysis Context:
${context}`,
      `User Question:
${params.question.slice(0, 1e3)}`
    ].join("\n\n");
    const interactionPromise = ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
      store: false
    });
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Gemini chat timeout")), GEMINI_TIMEOUT_MS);
    });
    const response = await Promise.race([interactionPromise, timeoutPromise]);
    if (response.output_text?.trim()) {
      return { reply: response.output_text.trim(), source: "gemini" };
    }
  } catch (err) {
    console.warn("[atsAnalyzer] Chat fallback to local assistant:", err.message);
  }
  return {
    reply: generateResumeFixReply(params),
    source: "assistant"
  };
}

// server/routes/resumes.ts
var ALLOWED_EXTENSIONS = /* @__PURE__ */ new Set([".pdf", ".docx"]);
function normalizeExperienceLevel(value) {
  if (value === "mid" || value === "senior") return value;
  return "fresher";
}
function normalizeCompanyTier(value) {
  return value === "faang" ? "faang" : "standard";
}
var upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1
  },
  fileFilter: (_req, file, cb) => {
    const ext = path4.extname(file.originalname || "").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new FileValidationError("Only PDF and DOCX files are allowed.", 400));
      return;
    }
    cb(null, true);
  }
});
function handleSingleUpload(req, res, next) {
  upload.single("resume")(req, res, (err) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "File is too large. Maximum size is 5MB." : "Invalid file upload request.";
      res.status(400).json({ error: msg });
      return;
    }
    if (err instanceof FileValidationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(400).json({ error: "Unable to process uploaded file." });
  });
}
function createResumesRouter() {
  const router = Router2();
  router.use(requireAuth);
  router.get("/", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const resumes = db.listResumesForUser(req.user.id);
    res.json(resumes);
  });
  router.post("/upload", handleSingleUpload, async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "Please attach a PDF or DOCX resume file." });
        return;
      }
      const jobDescription = typeof req.body?.jobDescription === "string" ? req.body.jobDescription.slice(0, 8e3) : void 0;
      const targetRole = typeof req.body?.targetRole === "string" ? req.body.targetRole.trim().slice(0, 100) : void 0;
      const experienceLevel = normalizeExperienceLevel(req.body?.experienceLevel);
      const companyTier = normalizeCompanyTier(req.body?.companyTier);
      const parsed = await parseResumeBuffer(req.file.buffer, req.file.originalname);
      const resumeId = crypto5.randomUUID();
      const analysis = await analyzeResumeContent({
        resumeId,
        fileName: parsed.fileName,
        resumeText: parsed.text,
        jobDescription,
        targetRole,
        experienceLevel,
        companyTier
      });
      const resumeRecord = {
        id: resumeId,
        userId: req.user.id,
        fileName: parsed.fileName,
        uploadDate: analysis.createdAt,
        atsScore: analysis.scores.overall,
        status: "completed",
        targetRole: analysis.targetRole,
        experienceLevel,
        companyTier,
        analysisSource: analysis.analysisSource
      };
      db.saveResumeWithAnalysis(resumeRecord, {
        ...analysis,
        userId: req.user.id
      });
      const { userId: _uid, ...publicResume } = resumeRecord;
      res.status(201).json({ resume: publicResume, analysis });
    } catch (err) {
      if (err instanceof FileValidationError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      console.error("[resumes/upload] error:", err.message);
      res.status(500).json({ error: "Failed to analyze resume." });
    }
  });
  router.post("/analyze-text", async (req, res) => {
    try {
      const {
        resumeText,
        fileName,
        jobDescription,
        targetRole,
        experienceLevel: rawLevel,
        companyTier: rawTier
      } = req.body;
      const cleanText = typeof resumeText === "string" ? resumeText.trim() : "";
      if (cleanText.length < 60) {
        res.status(400).json({ error: "Please provide at least 60 characters of resume text." });
        return;
      }
      if (cleanText.length > 5e4) {
        res.status(400).json({ error: "Resume text exceeds maximum allowed length." });
        return;
      }
      const safeFileName = sanitizeDisplayFileName(fileName || "Pasted_Resume.txt");
      const experienceLevel = normalizeExperienceLevel(rawLevel);
      const companyTier = normalizeCompanyTier(rawTier);
      const resumeId = crypto5.randomUUID();
      const analysis = await analyzeResumeContent({
        resumeId,
        fileName: safeFileName,
        resumeText: cleanText,
        jobDescription: typeof jobDescription === "string" ? jobDescription.slice(0, 8e3) : void 0,
        targetRole: typeof targetRole === "string" ? targetRole.trim().slice(0, 100) : void 0,
        experienceLevel,
        companyTier
      });
      const resumeRecord = {
        id: resumeId,
        userId: req.user.id,
        fileName: safeFileName,
        uploadDate: analysis.createdAt,
        atsScore: analysis.scores.overall,
        status: "completed",
        targetRole: analysis.targetRole,
        experienceLevel,
        companyTier,
        analysisSource: analysis.analysisSource
      };
      db.saveResumeWithAnalysis(resumeRecord, {
        ...analysis,
        userId: req.user.id
      });
      const { userId: _uid, ...publicResume } = resumeRecord;
      res.status(201).json({ resume: publicResume, analysis });
    } catch (err) {
      console.error("[resumes/analyze-text] error:", err.message);
      res.status(500).json({ error: "Failed to analyze resume text." });
    }
  });
  router.post("/chat", async (req, res) => {
    try {
      const { resumeId, question } = req.body;
      const cleanQuestion = typeof question === "string" ? question.trim() : "";
      if (!cleanQuestion) {
        res.status(400).json({ error: "Please enter a question for the resume assistant." });
        return;
      }
      if (cleanQuestion.length > 1e3) {
        res.status(400).json({ error: "Question must be under 1000 characters." });
        return;
      }
      let analysis = null;
      if (typeof resumeId === "string" && resumeId.trim()) {
        analysis = db.getAnalysisForUser(resumeId.trim(), req.user.id) || null;
        if (!analysis) {
          res.status(404).json({ error: "Resume analysis not found." });
          return;
        }
      }
      const result = await generateResumeChatAnswer({
        question: cleanQuestion,
        analysis
      });
      res.json(result);
    } catch (err) {
      console.error("[resumes/chat] error:", err.message);
      res.status(500).json({ error: "Unable to generate assistant reply." });
    }
  });
  router.get("/:id/analysis", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const analysis = db.getAnalysisForUser(String(req.params.id), req.user.id);
    if (!analysis) {
      res.status(404).json({ error: "Resume analysis not found." });
      return;
    }
    res.json(analysis);
  });
  router.delete("/:id", (req, res) => {
    const deleted = db.deleteResumeForUser(String(req.params.id), req.user.id);
    if (!deleted) {
      res.status(404).json({ error: "Resume not found." });
      return;
    }
    res.json({ ok: true });
  });
  return router;
}

// server/routes/showcase.ts
import crypto6 from "node:crypto";
import { Router as Router3 } from "express";
function scrubPrivatePii(rawText) {
  return rawText.replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, "[email-redacted]").replace(/(\+?\d[\d\s\-()]{7,}\d)/g, "[phone-redacted]");
}
function validateSafeProfileUrl(url, allowedHosts) {
  if (!url || typeof url !== "string") return void 0;
  const trimmed = url.trim();
  if (!trimmed) return void 0;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return void 0;
    if (allowedHosts && !allowedHosts.some((h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`))) {
      return void 0;
    }
    return parsed.toString();
  } catch {
    return void 0;
  }
}
function createShowcaseRouter() {
  const router = Router3();
  router.get("/", (_req, res) => {
    res.json(db.listShowcase());
  });
  router.post("/submit", requireAuth, (req, res) => {
    const { resumeId, displayName, headline, linkedinUrl, githubUrl, templateId, templateName } = req.body;
    if (!resumeId || typeof resumeId !== "string") {
      res.status(400).json({ error: "resumeId is required." });
      return;
    }
    const analysis = db.getAnalysisForUser(resumeId, req.user.id);
    if (!analysis) {
      res.status(404).json({ error: "Resume analysis not found." });
      return;
    }
    if (analysis.scores.overall < 80) {
      res.status(400).json({
        error: "Only resumes scoring 80% or higher can be featured in the Top Resumes Showcase."
      });
      return;
    }
    const safeLinkedin = validateSafeProfileUrl(linkedinUrl, ["linkedin.com"]);
    const safeGithub = validateSafeProfileUrl(githubUrl, ["github.com"]);
    const rawText = analysis.extractedText || analysis.extractedTextSnippet || "";
    const sampleBullets = rawText.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^([•\-–—*]|\d+[.)])\s+/.test(l)).map((l) => scrubPrivatePii(l.replace(/^([•\-–—*]|\d+[.)])\s+/, "").trim())).slice(0, 3);
    const entry = {
      id: `community-${crypto6.randomUUID()}`,
      candidateName: (displayName || req.user.name || "Community Member").trim().slice(0, 60),
      headline: (headline || analysis.targetRole || "Software Engineer").trim().slice(0, 90),
      targetRole: analysis.targetRole || "Full Stack Developer",
      experienceLevel: analysis.experienceLevel || "fresher",
      companyTier: analysis.companyTier || "standard",
      atsScore: analysis.scores.overall,
      templateId: templateId || "jakes-overleaf",
      templateName: templateName || "Jake's Resume (Overleaf Classic)",
      sourceLabel: "Community Opt-In (PII Scrubbed)",
      isRealProfile: true,
      linkedinUrl: safeLinkedin,
      githubUrl: safeGithub,
      whyItScoredHigh: [
        `Achieved ${analysis.scores.overall}% overall ATS score (${analysis.scores.keywordMatch}% keyword alignment)`,
        `Formatting score ${analysis.scores.formatting}% across ${analysis.sectionsDetected?.length || 0} standard sections`,
        analysis.summary || "Verified high-impact resume structure"
      ],
      standoutKeywords: analysis.keywords.found.slice(0, 10),
      sampleBullets: sampleBullets.length > 0 ? sampleBullets : ["Quantified technical impact and clean ATS section structure."],
      redactedResumeText: scrubPrivatePii(rawText.slice(0, 6e3)),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.addShowcaseResume(entry);
    res.status(201).json(entry);
  });
  router.post("/import-github", requireAuth, async (req, res) => {
    const { username, targetRole, linkedinUrl } = req.body;
    const cleanUser = typeof username === "string" ? username.trim() : "";
    if (!/^[a-zA-Z0-9-]{1,39}$/.test(cleanUser)) {
      res.status(400).json({ error: "Enter a valid public GitHub username." });
      return;
    }
    try {
      const headers = {
        Accept: "application/vnd.github+json",
        "User-Agent": "ATSChecker-Showcase-Importer"
      };
      const [profileRes, readmeRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { headers }),
        fetch(`https://raw.githubusercontent.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(cleanUser)}/main/README.md`, { headers })
      ]);
      if (!profileRes.ok) {
        res.status(404).json({ error: "Public GitHub profile not found." });
        return;
      }
      const profile = await profileRes.json();
      let readmeText = "";
      if (readmeRes.ok) {
        readmeText = (await readmeRes.text()).slice(0, 8e3);
      }
      const combinedText = [
        profile.name || cleanUser,
        profile.location || "",
        profile.html_url || "",
        profile.bio ? `SUMMARY
${profile.bio}` : "",
        readmeText ? `EXPERIENCE & PROJECTS
${readmeText}` : ""
      ].filter(Boolean).join("\n\n");
      if (combinedText.length < 80) {
        res.status(400).json({
          error: "This GitHub profile does not have enough public bio/README resume text to evaluate."
        });
        return;
      }
      const analysis = await analyzeResumeContent({
        resumeId: `gh-${cleanUser}`,
        fileName: `${cleanUser}-github.md`,
        resumeText: combinedText,
        targetRole: targetRole || "Full Stack Developer",
        experienceLevel: "fresher"
      });
      if (analysis.scores.overall < 70) {
        res.status(422).json({
          error: `Public profile scored ${analysis.scores.overall}%. Only profiles scoring 70%+ are added to the showcase.`,
          score: analysis.scores.overall
        });
        return;
      }
      const entry = {
        id: `gh-${cleanUser.toLowerCase()}`,
        candidateName: profile.name || cleanUser,
        headline: profile.bio?.slice(0, 80) || `${targetRole || "Developer"} (Public GitHub)`,
        targetRole: targetRole || "Full Stack Developer",
        experienceLevel: "fresher",
        companyTier: "standard",
        atsScore: analysis.scores.overall,
        templateId: "jakes-overleaf",
        templateName: "Jake's Resume (Overleaf Classic)",
        sourceLabel: "Public GitHub Profile",
        isRealProfile: true,
        githubUrl: profile.html_url || `https://github.com/${cleanUser}`,
        linkedinUrl: validateSafeProfileUrl(linkedinUrl, ["linkedin.com"]),
        portfolioUrl: validateSafeProfileUrl(profile.blog),
        whyItScoredHigh: [
          `Evaluated public GitHub profile README at ${analysis.scores.overall}% ATS readiness`,
          `Matched ${analysis.keywords.found.length} target keywords automatically`
        ],
        standoutKeywords: analysis.keywords.found.slice(0, 10),
        sampleBullets: combinedText.split(/\r?\n/).filter((l) => l.trim().startsWith("-") || l.trim().startsWith("*")).map((l) => scrubPrivatePii(l.replace(/^[-*]\s*/, "").trim())).slice(0, 3),
        redactedResumeText: scrubPrivatePii(combinedText.slice(0, 6e3)),
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      db.addShowcaseResume(entry);
      res.status(201).json(entry);
    } catch (err) {
      console.error("[showcase/import-github] error:", err.message);
      res.status(502).json({ error: "Unable to reach GitHub public API right now." });
    }
  });
  return router;
}

// server/app.ts
function getAllowedOrigins() {
  const origins = /* @__PURE__ */ new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "https://ats-checker-web.vercel.app"
  ]);
  if (process.env.ALLOWED_ORIGIN) {
    for (const origin of process.env.ALLOWED_ORIGIN.split(",")) {
      const trimmed = origin.trim();
      if (trimmed) origins.add(trimmed);
    }
  }
  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`);
  }
  return origins;
}
function createApp() {
  const app2 = express();
  app2.set("trust proxy", 1);
  const allowedOrigins = getAllowedOrigins();
  app2.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"]
        }
      },
      frameguard: { action: "deny" },
      noSniff: true
    })
  );
  app2.use((_req, res, next) => {
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });
  app2.use((req, res, next) => {
    const allowedMethods = /* @__PURE__ */ new Set(["GET", "POST", "PATCH", "DELETE", "OPTIONS", "HEAD"]);
    if (!allowedMethods.has(req.method.toUpperCase())) {
      res.status(405).json({ error: "Method not allowed." });
      return;
    }
    next();
  });
  app2.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
        } else {
          callback(new Error("Origin not allowed by CORS policy."));
        }
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token"]
    })
  );
  app2.use(express.json({ limit: "100kb" }));
  app2.use(cookieParser());
  if (process.env.NODE_ENV !== "test") {
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1e3,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many authentication requests. Please try again shortly." }
    });
    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1e3,
      max: 180,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Rate limit exceeded. Please slow down." }
    });
    app2.use("/api/auth", authLimiter);
    app2.use("/api", apiLimiter);
  }
  app2.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app2.use("/api", requireCsrf);
  app2.use("/api/auth", createAuthRouter());
  app2.use("/api/resumes", createResumesRouter());
  app2.use("/api/showcase", createShowcaseRouter());
  app2.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  return app2;
}

// server/vercel.ts
var app = createApp();
var vercel_default = app;
export {
  vercel_default as default
};
