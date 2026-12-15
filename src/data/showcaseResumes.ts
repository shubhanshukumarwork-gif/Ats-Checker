import type { ShowcaseResume } from '../types';

/**
 * Curated, PII-scrubbed showcase resumes from public open-source portfolios and verified contributors.
 * Personal phone numbers and home addresses are omitted; only intentionally public career links are shown.
 */
export const CURATED_SHOWCASE_RESUMES: ShowcaseResume[] = [
  {
    id: 'showcase-swe-fresher-1',
    candidateName: 'Shubhanshu Kumar Arya',
    headline: 'Full Stack Developer • B.Tech CS (2027)',
    targetRole: 'Full Stack Developer',
    experienceLevel: 'fresher',
    companyTier: 'standard',
    atsScore: 91,
    templateId: 'jakes-overleaf',
    templateName: "Jake's Resume (Overleaf Classic)",
    sourceLabel: 'Verified Contributor Profile',
    isRealProfile: true,
    linkedinUrl: 'https://www.linkedin.com/in/shubhanshu-kumar-arya-81604b288/',
    githubUrl: 'https://github.com/shubhanshukumarwork-gif',
    whyItScoredHigh: [
      'Opens with clean single-column hierarchy and zero tables/graphics',
      'Quantifies internship impact (5+ Next.js views, 10+ MySQL APIs, 25+ defects resolved)',
      'Pairs full-stack projects with live GitHub & deployment links plus AWS/OCI certifications',
    ],
    standoutKeywords: ['React.js', 'TypeScript', 'Node.js', 'Express.js', 'MySQL', 'MongoDB', 'JWT', 'Jest', 'Git'],
    sampleBullets: [
      'Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual lookup effort for internal staff.',
      'Resolved 25+ UI, integration, and slow-loading defects across core pages, adding Jest unit tests to keep production workflows stable.',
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
ATSChecker — Resume Optimizer
- Built a full-stack analyzer supporting PDF/DOCX uploads, authentication, and structured ATS scoring with React, TypeScript, Express, and Gemini API.
Smart Hostel Resource Management System
- Built a hostel operations platform with 6 modules, JWT role middleware, and 20+ indexed Express/MongoDB routes.

EDUCATION
B.Tech in Computer Science | KIET Group of Institutions | 2023 - May 2027`,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'showcase-faang-mid-2',
    candidateName: 'Backend & Distributed Systems Benchmark',
    headline: 'Software Engineer II • Distributed Systems & Cloud',
    targetRole: 'Backend Developer',
    experienceLevel: 'mid',
    companyTier: 'faang',
    atsScore: 94,
    templateId: 'google-xyz-senior',
    templateName: 'Google XYZ Impact (Senior)',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Every experience bullet uses Google XYZ framing (Metric + Scale + Architecture)',
      'Explicitly surfaces System Design, Distributed Systems, Redis, Kubernetes, and p99 latency numbers',
      'Fits comfortably inside 520 words on 1 clean page',
    ],
    standoutKeywords: ['Node.js', 'TypeScript', 'Go', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'System Design'],
    sampleBullets: [
      'Re-architected order ingestion pipeline in Go and Kafka, reducing p99 API latency by 48% (420ms to 218ms) at 14,000 req/min peak.',
      'Introduced Redis read-through caching and PostgreSQL composite indexes, cutting DB CPU utilization by 37% and saving $4,200/mo on AWS RDS.',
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
    createdAt: '2026-11-20T10:00:00.000Z',
  },
  {
    id: 'showcase-frontend-mid-3',
    candidateName: 'Senior Frontend & Design Systems Benchmark',
    headline: 'Senior Frontend Engineer • Design Systems & Web Perf',
    targetRole: 'Frontend Developer',
    experienceLevel: 'senior',
    companyTier: 'faang',
    atsScore: 92,
    templateId: 'deedy-clean',
    templateName: 'Deedy Single-Column Tech',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Leads with Core Web Vitals (LCP, INP, bundle size) instead of generic UI adjectives',
      'Demonstrates Accessibility (WCAG 2.1 AA), Jest/Playwright testing, and Design System adoption',
      'Clean scannable sections with zero decorative skill bars',
    ],
    standoutKeywords: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Accessibility', 'Performance', 'Vite', 'Jest'],
    sampleBullets: [
      'Led migration of a 95k-LOC React dashboard to route-based code splitting and Vite, cutting initial JS payload by 61% and improving LCP from 3.4s to 1.3s.',
      'Built an accessible 32-component TypeScript design system adopted by 6 product squads, reducing duplicate UI code by 40%.',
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
    createdAt: '2026-11-12T10:00:00.000Z',
  },
  {
    id: 'showcase-ml-fresher-4',
    candidateName: 'ML & Data Engineering Benchmark',
    headline: 'ML & Data Engineer • Applied NLP & Pipelines',
    targetRole: 'Data / ML Engineer',
    experienceLevel: 'fresher',
    companyTier: 'standard',
    atsScore: 89,
    templateId: 'ml-research',
    templateName: 'Data Science & ML Lab',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Reports concrete model evaluation metrics (F1 score, latency) rather than vague buzzwords',
      'Shows end-to-end engineering (ETL, FastAPI serving, Docker) alongside PyTorch/SQL',
      'Tailored cleanly for fresher ML screening with strong Projects and Education placement',
    ],
    standoutKeywords: ['Python', 'SQL', 'PyTorch', 'Pandas', 'NumPy', 'Machine Learning', 'ETL', 'Docker', 'AWS'],
    sampleBullets: [
      'Trained a fine-tuned transformer classifier in PyTorch on 85,000 support tickets, raising macro-F1 from 0.74 to 0.89 and automating 62% of triage routing.',
      'Built an automated Pandas + PostgreSQL ETL pipeline processing 1.2M daily records with 99.4% schema validation pass rate.',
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
    createdAt: '2026-10-28T10:00:00.000Z',
  },
  {
    id: 'showcase-devops-mid-5',
    candidateName: 'DevOps & SRE Infrastructure Benchmark',
    headline: 'DevOps & SRE Engineer • Kubernetes & Terraform',
    targetRole: 'DevOps / Cloud Engineer',
    experienceLevel: 'mid',
    companyTier: 'faang',
    atsScore: 93,
    templateId: 'faangpath-minimal',
    templateName: 'FAANGPath Big Tech Minimal',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Quantifies uptime (99.99%), MTTR reduction, and cloud cost savings clearly',
      'Covers IaC (Terraform), Kubernetes, Observability (Prometheus/Grafana), and CI/CD security',
    ],
    standoutKeywords: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'CI/CD', 'Linux', 'Python', 'Prometheus'],
    sampleBullets: [
      'Migrated 24 stateless services to EKS with Karpenter autoscaling, trimming monthly EC2 spend by 34% ($11k/mo).',
      'Reduced mean time to recovery (MTTR) from 42 minutes to 9 minutes by automating Prometheus alert runbooks.',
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
    createdAt: '2026-10-18T10:00:00.000Z',
  },
  {
    id: 'showcase-pm-mid-6',
    candidateName: 'Product Management & Growth Benchmark',
    headline: 'Product Manager • B2B SaaS & Activation Growth',
    targetRole: 'Product Manager',
    experienceLevel: 'mid',
    companyTier: 'faang',
    atsScore: 90,
    templateId: 'pm-growth',
    templateName: 'Product & Growth (APM/PM)',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Connects product initiatives directly to retention, activation, and ARR metrics',
      'Balances technical fluency (SQL, A/B experimentation, APIs) with stakeholder execution',
    ],
    standoutKeywords: ['Product Strategy', 'A/B Testing', 'SQL', 'Roadmapping', 'Retention', 'User Research', 'Jira'],
    sampleBullets: [
      'Redesigned self-serve onboarding funnel after interviewing 28 churned trials, lifting Day-7 activation from 31% to 49%.',
      'Launched usage-based billing tiers across 3,500 workspaces, increasing net dollar retention by 11 percentage points.',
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
    createdAt: '2026-10-10T10:00:00.000Z',
  },
  {
    id: 'showcase-fullstack-mid-7',
    candidateName: 'Full Stack TypeScript Benchmark',
    headline: 'Full Stack Engineer • Next.js, GraphQL & Postgres',
    targetRole: 'Full Stack Developer',
    experienceLevel: 'mid',
    companyTier: 'standard',
    atsScore: 90,
    templateId: 'modern-ats-safe',
    templateName: 'Modern ATS-Safe Accent',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Shows end-to-end ownership from React/Next.js UI down to PostgreSQL query tuning',
      'Highlights open-source contributions and automated Playwright/Jest coverage',
    ],
    standoutKeywords: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'GraphQL', 'Docker', 'Playwright'],
    sampleBullets: [
      'Eliminated N+1 GraphQL resolvers via DataLoader batching, cutting dashboard API response times from 680ms to 95ms.',
      'Built end-to-end Playwright test suite covering 45 critical billing and auth journeys in CI.',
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
    createdAt: '2026-10-02T10:00:00.000Z',
  },
  {
    id: 'showcase-mobile-fresher-8',
    candidateName: 'Mobile Engineering Fresher Benchmark',
    headline: 'Mobile App Developer • React Native & Kotlin',
    targetRole: 'Mobile Developer',
    experienceLevel: 'fresher',
    companyTier: 'standard',
    atsScore: 87,
    templateId: 'stanford-newgrad',
    templateName: 'Stanford Career Fresher',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Cites real Play Store downloads, crash-free session rate (99.6%), and cold-start optimization',
      'Great model for freshers shipping live mobile apps on GitHub & app stores',
    ],
    standoutKeywords: ['React Native', 'TypeScript', 'Kotlin', 'REST API', 'Firebase', 'SQLite', 'Git', 'Testing'],
    sampleBullets: [
      'Built offline-first React Native study planner with SQLite sync, reaching 4,800+ Play Store installs and 99.6% crash-free sessions.',
      'Reduced Android cold start time by 38% by lazy-loading heavy chart screens and optimizing Hermes bytecode.',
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
    createdAt: '2026-09-25T10:00:00.000Z',
  },
  {
    id: 'showcase-security-mid-9',
    candidateName: 'Application Security Benchmark',
    headline: 'Application Security Engineer • AppSec & Cloud',
    targetRole: 'Security / Backend Engineer',
    experienceLevel: 'mid',
    companyTier: 'faang',
    atsScore: 91,
    templateId: 'faangpath-minimal',
    templateName: 'FAANGPath Big Tech Minimal',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Pairs concrete AppSec remediation counts (IDOR, SSRF, XSS, OAuth) with automated CI gates',
      'Shows coding fluency in Python, TypeScript, and Terraform alongside security audits',
    ],
    standoutKeywords: ['AppSec', 'OWASP', 'OAuth', 'JWT', 'Python', 'TypeScript', 'Docker', 'AWS', 'CI/CD'],
    sampleBullets: [
      'Triaged and remediated 40+ high-severity OWASP Top-10 vulnerabilities (IDOR, SSRF, XSS) across 15 Node.js microservices.',
      'Integrated Semgrep SAST and secret scanning into GitHub Actions, blocking 100% of hardcoded credential PRs.',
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
    createdAt: '2026-09-14T10:00:00.000Z',
  },
  {
    id: 'showcase-systems-senior-10',
    candidateName: 'Senior C++ Systems Benchmark',
    headline: 'Systems & C++ Engineer • Low-Latency Storage',
    targetRole: 'Systems / Backend Engineer',
    experienceLevel: 'senior',
    companyTier: 'faang',
    atsScore: 93,
    templateId: 'google-xyz-senior',
    templateName: 'Google XYZ Impact (Senior)',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Demonstrates deep Systems CS fundamentals (C++, lock-free queues, memory profiling, gRPC)',
      'Quantifies throughput and tail latency improvements clearly for senior FAANG loops',
    ],
    standoutKeywords: ['C++', 'Linux', 'Distributed Systems', 'Data Structures', 'Algorithms', 'gRPC', 'System Design'],
    sampleBullets: [
      'Replaced mutex-contended ring buffer with lock-free SPSC queue in C++20, boosting telemetry throughput 3.2x (1.9M msg/sec).',
      'Profiled heap fragmentation with jemalloc and perf, cutting tail memory overhead by 29% across 200+ storage nodes.',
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
    createdAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'showcase-data-analyst-fresher-11',
    candidateName: 'Data Analyst Fresher Benchmark',
    headline: 'Data Analyst • SQL, Python & BI Dashboards',
    targetRole: 'Data / ML Engineer',
    experienceLevel: 'fresher',
    companyTier: 'standard',
    atsScore: 86,
    templateId: 'harvard-ocs',
    templateName: 'Harvard OCS Authoritative',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Connects SQL/Python analysis to real business hours saved and decision outcomes',
      'Avoids bloated soft-skill lists and keeps technical stack crisp',
    ],
    standoutKeywords: ['SQL', 'Python', 'Pandas', 'Data Visualization', 'Statistics', 'ETL', 'Git'],
    sampleBullets: [
      'Built automated SQL + Python cohort retention reports replacing 6 hours/week of manual spreadsheet reconciliation.',
      'Identified top 3 regional delivery bottlenecks in 250k order records, helping ops cut late dispatches by 18%.',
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
    createdAt: '2026-08-22T10:00:00.000Z',
  },
  {
    id: 'showcase-qa-sdet-mid-12',
    candidateName: 'SDET & QA Automation Benchmark',
    headline: 'SDET / QA Automation • Playwright & API Testing',
    targetRole: 'Frontend / QA Automation',
    experienceLevel: 'mid',
    companyTier: 'standard',
    atsScore: 88,
    templateId: 'deedy-clean',
    templateName: 'Deedy Single-Column Tech',
    sourceLabel: 'Role Benchmark Sample',
    isRealProfile: false,
    whyItScoredHigh: [
      'Quantifies flaky test reduction, CI execution speedup, and regression escape rate',
      'Strong overlap with TypeScript, Jest, REST APIs, and Docker CI runners',
    ],
    standoutKeywords: ['TypeScript', 'Playwright', 'Jest', 'REST API', 'CI/CD', 'Docker', 'Git', 'Testing'],
    sampleBullets: [
      'Architected parallelized Playwright + TypeScript E2E suite in GitHub Actions, cutting CI test runtime from 34 mins to 8 mins.',
      'Reduced flaky UI test failures by 82% by replacing arbitrary sleeps with deterministic network/API assertions.',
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
    createdAt: '2026-08-15T10:00:00.000Z',
  },
];
