import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  SparklesIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  DocumentPlusIcon,
  PlusIcon,
  TrashIcon,
  CheckBadgeIcon,
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  CodeBracketIcon,
  ArrowTopRightOnSquareIcon,
  ClipboardDocumentIcon,
} from '@heroicons/react/24/outline';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import ResumeFixChat from '../components/results/ResumeFixChat';
import {
  DEFAULT_RESUME_DRAFT,
  TOP_10_RESUME_TEMPLATES,
  applyAutoFixesToDraft,
  buildResumeWordDocBlob,
  parseResumeTextToDraft,
  resumeDraftToPlainText,
  type ResumeDraft,
  type ResumeTemplateSpec,
} from '../data/resumeTemplates';
import { CURATED_SHOWCASE_RESUMES } from '../data/showcaseResumes';
import {
  extractPlainTextFromLatex,
  generateLatexFromDraft,
} from '../utils/latexGenerator';
import { runDeterministicAtsAnalysis } from '../utils/atsEngine';
import { resumeService } from '../services/resume';
import type { CompanyTier, ExperienceLevel, ResumeAnalysis } from '../types';

const BLANK_DRAFT: ResumeDraft = {
  fullName: '',
  headline: '',
  email: '',
  phone: '',
  location: '',
  links: '',
  summary: '',
  skills: '',
  experience: [
    {
      role: '',
      company: '',
      period: '',
      location: '',
      bullets: [''],
    },
  ],
  projects: [
    {
      name: '',
      tech: '',
      link: '',
      bullets: [''],
    },
  ],
  education: '',
  certifications: '',
};

const WRITING_GUIDE_SECTIONS = [
  {
    title: '1. Header & Links (Keep Plain Text)',
    body: 'Put Name, City, Phone, Email, GitHub, and LinkedIn in clean single-line text at the top. Never place contact details inside images, sidebars, or PDF text boxes where ATS parsers skip them.',
  },
  {
    title: '2. Experience & Project Bullets (Google XYZ)',
    body: 'Start every bullet with a strong action verb and include concrete scope or metrics: "Accomplished [X] as measured by [Y% / ms / users], by doing [Z stack]". Avoid passive openers like "Responsible for" or "Worked on".',
  },
  {
    title: '3. Skills Grouping (Match the JD)',
    body: 'Group skills cleanly into Languages, Frontend, Backend, Databases, and Tools. Only list technologies you can defend in a technical interview—mirroring exact spelling from the job description.',
  },
  {
    title: '4. Length & Layout (Single-Column 1 Page)',
    body: 'Students, freshers, and engineers under ~7 years of experience should stay on 1 crisp single-column LaTeX page (300–650 words). Compile in Overleaf, export PDF, then run it through our checker to verify text extractability.',
  },
];

const ResumeBuilder: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as {
    fromAnalysis?: ResumeAnalysis;
    autoFix?: boolean;
  } | null;
  const incomingAnalysis = routeState?.fromAnalysis;

  const initialSetup = useMemo(() => {
    if (!incomingAnalysis) {
      return { draft: DEFAULT_RESUME_DRAFT, fixes: [] as string[] };
    }
    const rawText =
      incomingAnalysis.extractedText || incomingAnalysis.extractedTextSnippet || '';
    const parsed = parseResumeTextToDraft(rawText, incomingAnalysis);
    if (routeState?.autoFix) {
      const { fixedDraft, appliedFixes } = applyAutoFixesToDraft(parsed, incomingAnalysis);
      return { draft: fixedDraft, fixes: appliedFixes };
    }
    return { draft: parsed, fixes: [] as string[] };
  }, [incomingAnalysis, routeState?.autoFix]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    TOP_10_RESUME_TEMPLATES[0].id
  );
  const [editorMode, setEditorMode] = useState<'visual' | 'latex'>('visual');
  const [draft, setDraft] = useState<ResumeDraft>(initialSetup.draft);
  const [customLatex, setCustomLatex] = useState<string | null>(null);
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [appliedFixes, setAppliedFixes] = useState<string[]>(initialSetup.fixes);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    incomingAnalysis?.experienceLevel || 'fresher'
  );
  const [companyTier, setCompanyTier] = useState<CompanyTier>(
    incomingAnalysis?.companyTier || 'standard'
  );
  const [isRunningCheck, setIsRunningCheck] = useState(false);
  const [error, setError] = useState('');

  const selectedTemplate: ResumeTemplateSpec = useMemo(
    () =>
      TOP_10_RESUME_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
      TOP_10_RESUME_TEMPLATES[0],
    [selectedTemplateId]
  );

  const generatedLatex = useMemo(
    () => generateLatexFromDraft(draft, selectedTemplate),
    [draft, selectedTemplate]
  );

  const activeLatexSource = customLatex ?? generatedLatex;

  const plainTextForScoring = useMemo(() => {
    if (editorMode === 'latex' && customLatex !== null) {
      return extractPlainTextFromLatex(customLatex);
    }
    return resumeDraftToPlainText(draft);
  }, [editorMode, customLatex, draft]);

  const liveAnalysis = useMemo(
    () =>
      runDeterministicAtsAnalysis({
        resumeId: 'builder-preview',
        fileName: `${draft.fullName || 'Resume'}_${selectedTemplate.id}.tex`,
        resumeText: plainTextForScoring || 'Empty draft',
        targetRole: draft.headline || 'Full Stack Developer',
        experienceLevel,
        companyTier,
      }),
    [plainTextForScoring, draft.fullName, draft.headline, selectedTemplate.id, experienceLevel, companyTier]
  );

  const relatedReferences = useMemo(() => {
    const levelMatches = CURATED_SHOWCASE_RESUMES.filter(
      (r) => r.experienceLevel === selectedTemplate.recommendedLevel
    );
    return (levelMatches.length >= 2 ? levelMatches : CURATED_SHOWCASE_RESUMES).slice(0, 3);
  }, [selectedTemplate.recommendedLevel]);

  const handleSelectTemplate = (template: ResumeTemplateSpec) => {
    setSelectedTemplateId(template.id);
    setExperienceLevel(template.recommendedLevel);
    setCustomLatex(null);
    if (!incomingAnalysis && template.starterDraft && Object.keys(template.starterDraft).length > 0) {
      setDraft((prev) => ({
        ...prev,
        headline: template.starterDraft.headline ?? prev.headline,
        skills: template.starterDraft.skills ?? prev.skills,
      }));
    }
  };

  const handleApplyAutoFix = () => {
    const { fixedDraft, appliedFixes: fixes } = applyAutoFixesToDraft(
      draft,
      incomingAnalysis || liveAnalysis
    );
    setDraft(fixedDraft);
    setCustomLatex(null);
    setAppliedFixes(fixes);
  };

  const handleRunFullCheck = async () => {
    if (plainTextForScoring.trim().length < 60) {
      setError('Add at least 60 characters across your resume before running a full ATS check.');
      return;
    }
    try {
      setIsRunningCheck(true);
      setError('');
      const { resume } = await resumeService.analyzeText(
        plainTextForScoring,
        `${(draft.fullName || 'Resume').replace(/\s+/g, '_')}_${selectedTemplate.id}.txt`,
        {
          targetRole: draft.headline || 'Full Stack Developer',
          experienceLevel,
          companyTier,
        }
      );
      navigate(`/results/${resume.id}`);
    } catch (err) {
      setError((err as Error).message || 'Unable to run ATS check.');
    } finally {
      setIsRunningCheck(false);
    }
  };

  const handleCopyLatex = async () => {
    try {
      await navigator.clipboard.writeText(activeLatexSource);
      setCopiedLatex(true);
      setTimeout(() => setCopiedLatex(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadTex = () => {
    const blob = new Blob([activeLatexSource], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(draft.fullName || 'resume').replace(/\s+/g, '_')}-${selectedTemplate.id}.tex`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadWord = () => {
    const blob = buildResumeWordDocBlob(draft, selectedTemplate);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(draft.fullName || 'resume').replace(/\s+/g, '_')}-ats.doc`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const fontClass = selectedTemplate.fontStyle === 'serif' ? 'font-editorial' : 'font-sans';

  const renderSection = (sectionKey: ResumeTemplateSpec['sectionOrder'][number]) => {
    const headingStyle = {
      color: selectedTemplate.accentColor,
      borderColor: selectedTemplate.accentColor,
    };

    switch (sectionKey) {
      case 'summary':
        if (!draft.summary.trim()) return null;
        return (
          <section key="summary" className="mb-4">
            <h3
              style={headingStyle}
              className="text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5"
            >
              Summary
            </h3>
            <p className="text-xs text-[#142822] leading-relaxed">{draft.summary}</p>
          </section>
        );
      case 'education':
        if (!draft.education.trim()) return null;
        return (
          <section key="education" className="mb-4">
            <h3
              style={headingStyle}
              className="text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5"
            >
              Education
            </h3>
            <p className="text-xs text-[#142822] whitespace-pre-line">{draft.education}</p>
          </section>
        );
      case 'skills':
        if (!draft.skills.trim()) return null;
        return (
          <section key="skills" className="mb-4">
            <h3
              style={headingStyle}
              className="text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5"
            >
              Technical Skills
            </h3>
            <p className="text-xs text-[#142822] whitespace-pre-line leading-relaxed">
              {draft.skills}
            </p>
          </section>
        );
      case 'experience':
        if (draft.experience.length === 0) return null;
        return (
          <section key="experience" className="mb-4">
            <h3
              style={headingStyle}
              className="text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-2"
            >
              Experience
            </h3>
            <div className="space-y-2.5">
              {draft.experience.map((exp, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline text-xs font-semibold text-[#142822]">
                    <span>
                      {exp.role || 'Role Title'}
                      {exp.company ? ` — ${exp.company}` : ''}
                    </span>
                    <span className="font-normal text-[#4a5953]">{exp.period}</span>
                  </div>
                  {exp.location && (
                    <div className="text-[11px] italic text-[#4a5953] mb-1">{exp.location}</div>
                  )}
                  <ul className="list-disc pl-4 space-y-0.5">
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((b, bIdx) => (
                        <li key={bIdx} className="text-xs text-[#142822] leading-snug">
                          {b}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      case 'projects':
        if (draft.projects.length === 0) return null;
        return (
          <section key="projects" className="mb-4">
            <h3
              style={headingStyle}
              className="text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-2"
            >
              Projects
            </h3>
            <div className="space-y-2.5">
              {draft.projects.map((proj, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline text-xs font-semibold text-[#142822]">
                    <span>
                      {proj.name || 'Project Name'}
                      {proj.tech ? (
                        <span className="font-normal text-[#4a5953]"> | {proj.tech}</span>
                      ) : null}
                    </span>
                    {proj.link && (
                      <span className="font-normal text-[11px] text-[#0f6b56]">{proj.link}</span>
                    )}
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 mt-1">
                    {proj.bullets
                      .filter((b) => b.trim())
                      .map((b, bIdx) => (
                        <li key={bIdx} className="text-xs text-[#142822] leading-snug">
                          {b}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      case 'certifications':
        if (!draft.certifications.trim()) return null;
        return (
          <section key="certifications" className="mb-2">
            <h3
              style={headingStyle}
              className="text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5"
            >
              Certifications &amp; Achievements
            </h3>
            <p className="text-xs text-[#142822] whitespace-pre-line">{draft.certifications}</p>
          </section>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0f6b56] mb-1">
              LaTeX &amp; Overleaf Resume Studio • 100% Free
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822]">
              Templates, LaTeX &amp; Overleaf Builder
            </h1>
            <p className="text-sm text-[#4a5953] mt-1">
              {incomingAnalysis
                ? `Loaded your parsed resume (${incomingAnalysis.fileName || 'uploaded file'}). Edit visually, edit raw LaTeX, or open directly in Overleaf.`
                : 'Pick any of the 10 ATS-tested LaTeX templates, open it directly in Overleaf, or edit live here and export PDF/Word/.tex.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Official Overleaf POST API Form */}
            <form
              action="https://www.overleaf.com/docs"
              method="post"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <input
                type="hidden"
                name="encoded_snip"
                value={encodeURIComponent(activeLatexSource)}
              />
              <Button type="submit" size="sm">
                <ArrowTopRightOnSquareIcon className="h-4 w-4 mr-1.5" />
                Open in Overleaf
              </Button>
            </form>

            <Button size="sm" variant="outline" onClick={handleApplyAutoFix}>
              <WrenchScrewdriverIcon className="h-4 w-4 mr-1.5" />
              Auto-Fix Issues
            </Button>
            <Button size="sm" variant="outline" onClick={() => window.print()}>
              <PrinterIcon className="h-4 w-4 mr-1.5" />
              Save PDF
            </Button>
            <Button size="sm" variant="outline" onClick={handleDownloadWord}>
              <ArrowDownTrayIcon className="h-4 w-4 mr-1.5" />
              Word (.doc)
            </Button>
            <Button size="sm" variant="secondary" isLoading={isRunningCheck} onClick={handleRunFullCheck}>
              <SparklesIcon className="h-4 w-4 mr-1.5" />
              Re-Score Resume
            </Button>
          </div>
        </div>

        {/* Overleaf Round-Trip Hint Bar */}
        <Card padding="sm" className="bg-[#e8f3ef] border-[#cde3db] no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-[#142822]">
              <strong>Using Overleaf?</strong> Click <strong>Open in Overleaf</strong> to edit &amp;
              compile this exact LaTeX template after logging into Overleaf. When you download your
              compiled PDF from Overleaf, drop it on{' '}
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="underline font-bold text-[#0f6b56] cursor-pointer"
              >
                Check Resume
              </button>{' '}
              to score it and fix any remaining mistakes.
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button size="sm" variant="outline" onClick={handleDownloadTex}>
                Download .tex
              </Button>
              <Button size="sm" variant="ghost" onClick={() => navigate('/dashboard')}>
                Check Overleaf PDF &rarr;
              </Button>
            </div>
          </div>
        </Card>

        {appliedFixes.length > 0 && (
          <div className="p-4 bg-[#e8f3ef] border border-[#cde3db] rounded-2xl no-print">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#142822] mb-1.5">
              <CheckCircleIcon className="h-5 w-5 text-[#0f6b56]" />
              <span>Auto-Fixes Applied (Review any [X%] placeholders before compiling)</span>
            </div>
            <ul className="list-disc pl-6 text-xs text-[#142822] space-y-1">
              {appliedFixes.map((fix) => (
                <li key={fix}>{fix}</li>
              ))}
            </ul>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 no-print"
          >
            {error}
          </div>
        )}

        {/* Top 10 Global Templates Picker */}
        <Card className="no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#142822]">
                Top 10 Global LaTeX &amp; ATS Templates
              </h2>
              <p className="text-xs text-[#4a5953]">
                Single-column, Overleaf-compilable layouts modeled after top university &amp; tech
                platforms.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                aria-label="Experience Level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg bg-white"
              >
                <option value="fresher">Fresher (0–1 yrs)</option>
                <option value="mid">Mid-Level (2–5 yrs)</option>
                <option value="senior">Senior (5+ yrs)</option>
              </select>
              <select
                aria-label="Target Company Tier"
                value={companyTier}
                onChange={(e) => setCompanyTier(e.target.value as CompanyTier)}
                className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg bg-white"
              >
                <option value="standard">Standard ATS</option>
                <option value="faang">FAANG / Big Tech</option>
              </select>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraft(BLANK_DRAFT);
                  setCustomLatex(null);
                  setAppliedFixes([]);
                }}
              >
                <DocumentPlusIcon className="h-4 w-4 mr-1" />
                Blank
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraft(DEFAULT_RESUME_DRAFT);
                  setCustomLatex(null);
                  setAppliedFixes([]);
                }}
              >
                Sample
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {TOP_10_RESUME_TEMPLATES.map((tpl, idx) => {
              const active = tpl.id === selectedTemplate.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'border-[#0f6b56] bg-[#e8f3ef]/70 ring-2 ring-[#0f6b56]/20'
                      : 'border-[#e6e0d4] hover:border-[#0f6b56]/50 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#8c8578]">#{idx + 1}</span>
                    {active && <CheckBadgeIcon className="h-4 w-4 text-[#0f6b56]" />}
                  </div>
                  <div className="text-sm font-semibold text-[#142822] leading-snug mb-1">
                    {tpl.name}
                  </div>
                  <div className="text-[11px] text-[#0f6b56] font-medium mb-1">
                    {tpl.platform}
                  </div>
                  <div className="text-[11px] text-[#4a5953] leading-tight">{tpl.bestFor}</div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Mode Switcher: Visual Form vs LaTeX Code Editor */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="inline-flex bg-[#f3efe7] p-1 rounded-xl border border-[#e6e0d4]">
            <button
              type="button"
              onClick={() => setEditorMode('visual')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                editorMode === 'visual'
                  ? 'bg-white text-[#142822] shadow-xs'
                  : 'text-[#4a5953] hover:text-[#142822]'
              }`}
            >
              Visual Editor
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('latex')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                editorMode === 'latex'
                  ? 'bg-white text-[#142822] shadow-xs'
                  : 'text-[#4a5953] hover:text-[#142822]'
              }`}
            >
              <CodeBracketIcon className="h-4 w-4" />
              <span>LaTeX Source (.tex)</span>
            </button>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
              liveAnalysis.scores.overall >= 80
                ? 'bg-[#e8f3ef] text-[#0f6b56]'
                : liveAnalysis.scores.overall >= 65
                ? 'bg-amber-50 text-[#c26d1f]'
                : 'bg-red-50 text-red-700'
            }`}
          >
            Live ATS Score: {liveAnalysis.scores.overall}%
          </span>
        </div>

        {/* Main Split: Editor (Visual or LaTeX) + Live Preview Sheet */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 space-y-4 no-print">
            {editorMode === 'latex' ? (
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#142822]">
                      LaTeX Source Editor ({selectedTemplate.name})
                    </h3>
                    <p className="text-xs text-[#4a5953]">
                      Edit raw LaTeX here, copy to Overleaf, or click &ldquo;Open in Overleaf&rdquo;
                      above to launch directly.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={handleCopyLatex}>
                      <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
                      {copiedLatex ? 'Copied!' : 'Copy .tex'}
                    </Button>
                    {customLatex !== null && (
                      <Button size="sm" variant="ghost" onClick={() => setCustomLatex(null)}>
                        Reset Sync
                      </Button>
                    )}
                  </div>
                </div>

                <textarea
                  rows={24}
                  value={activeLatexSource}
                  onChange={(e) => setCustomLatex(e.target.value)}
                  spellCheck={false}
                  className="w-full p-4 rounded-xl bg-[#142822] text-[#e8f3ef] font-mono text-xs leading-relaxed border border-[#254239] focus:outline-none focus:ring-2 focus:ring-[#0f6b56]"
                />
              </Card>
            ) : (
              <>
                <Card>
                  <h3 className="text-lg font-bold text-[#142822] mb-4">
                    1. Contact &amp; Headline
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={draft.fullName}
                      onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                      placeholder="Full Name"
                      className="px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      value={draft.headline}
                      onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                      placeholder="Target Role (e.g. Full Stack Engineer)"
                      className="px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      placeholder="Email Address"
                      className="px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      placeholder="Phone Number"
                      className="px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                      placeholder="City, Country"
                      className="px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      value={draft.links}
                      onChange={(e) => setDraft({ ...draft, links: e.target.value })}
                      placeholder="github.com/... | linkedin.com/in/..."
                      className="px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                  </div>
                  <div className="mt-3">
                    <label className="block text-xs font-medium text-[#4a5953] mb-1">Summary</label>
                    <textarea
                      rows={3}
                      value={draft.summary}
                      onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                      placeholder="2–3 crisp sentences highlighting core stack and measurable impact..."
                      className="w-full px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                    />
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-bold text-[#142822]">2. Experience</h3>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          experience: [
                            ...draft.experience,
                            { role: '', company: '', period: '', location: '', bullets: [''] },
                          ],
                        })
                      }
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Add Role
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {draft.experience.map((exp, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#faf8f5] rounded-xl border border-[#e6e0d4] space-y-2"
                      >
                        <div className="flex justify-between items-center gap-2">
                          <div className="grid grid-cols-2 gap-2 flex-1">
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => {
                                const next = [...draft.experience];
                                next[idx] = { ...exp, role: e.target.value };
                                setDraft({ ...draft, experience: next });
                              }}
                              placeholder="Role / Title"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => {
                                const next = [...draft.experience];
                                next[idx] = { ...exp, company: e.target.value };
                                setDraft({ ...draft, experience: next });
                              }}
                              placeholder="Company"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                            <input
                              type="text"
                              value={exp.period}
                              onChange={(e) => {
                                const next = [...draft.experience];
                                next[idx] = { ...exp, period: e.target.value };
                                setDraft({ ...draft, experience: next });
                              }}
                              placeholder="Feb 2026 - Apr 2026"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                            <input
                              type="text"
                              value={exp.location}
                              onChange={(e) => {
                                const next = [...draft.experience];
                                next[idx] = { ...exp, location: e.target.value };
                                setDraft({ ...draft, experience: next });
                              }}
                              placeholder="Remote / City"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            aria-label="Remove role"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                experience: draft.experience.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          value={exp.bullets.join('\n')}
                          onChange={(e) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, bullets: e.target.value.split('\n') };
                            setDraft({ ...draft, experience: next });
                          }}
                          placeholder="One bullet per line (use action verbs + metrics)..."
                          className="w-full px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-bold text-[#142822]">3. Projects</h3>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projects: [
                            ...draft.projects,
                            { name: '', tech: '', link: '', bullets: [''] },
                          ],
                        })
                      }
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Add Project
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {draft.projects.map((proj, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#faf8f5] rounded-xl border border-[#e6e0d4] space-y-2"
                      >
                        <div className="flex justify-between items-center gap-2">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                            <input
                              type="text"
                              value={proj.name}
                              onChange={(e) => {
                                const next = [...draft.projects];
                                next[idx] = { ...proj, name: e.target.value };
                                setDraft({ ...draft, projects: next });
                              }}
                              placeholder="Project Name"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                            <input
                              type="text"
                              value={proj.tech}
                              onChange={(e) => {
                                const next = [...draft.projects];
                                next[idx] = { ...proj, tech: e.target.value };
                                setDraft({ ...draft, projects: next });
                              }}
                              placeholder="Tech Stack"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                            <input
                              type="text"
                              value={proj.link}
                              onChange={(e) => {
                                const next = [...draft.projects];
                                next[idx] = { ...proj, link: e.target.value };
                                setDraft({ ...draft, projects: next });
                              }}
                              placeholder="GitHub / Live URL"
                              className="px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            aria-label="Remove project"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                projects: draft.projects.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={proj.bullets.join('\n')}
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = { ...proj, bullets: e.target.value.split('\n') };
                            setDraft({ ...draft, projects: next });
                          }}
                          placeholder="One bullet per line..."
                          className="w-full px-2.5 py-1.5 border border-[#d6cfc2] rounded-lg text-sm bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </Card>

                <Card>
                  <h3 className="text-lg font-bold text-[#142822] mb-3">
                    4. Skills, Education &amp; Certifications
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#4a5953] mb-1">
                        Technical Skills
                      </label>
                      <textarea
                        rows={3}
                        value={draft.skills}
                        onChange={(e) => setDraft({ ...draft, skills: e.target.value })}
                        className="w-full px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4a5953] mb-1">
                        Education
                      </label>
                      <textarea
                        rows={2}
                        value={draft.education}
                        onChange={(e) => setDraft({ ...draft, education: e.target.value })}
                        className="w-full px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4a5953] mb-1">
                        Certifications &amp; Achievements
                      </label>
                      <textarea
                        rows={2}
                        value={draft.certifications}
                        onChange={(e) => setDraft({ ...draft, certifications: e.target.value })}
                        className="w-full px-3 py-2 border border-[#d6cfc2] rounded-xl text-sm"
                      />
                    </div>
                  </div>
                </Card>
              </>
            )}

            <ResumeFixChat
              analysis={liveAnalysis}
              onApplyAutoFix={handleApplyAutoFix}
              applyButtonLabel="Auto-Fix Draft Now"
            />
          </div>

          {/* Live Print-Ready Preview Sheet */}
          <div className="xl:col-span-6">
            <div
              className={`bg-white shadow-md border border-[#dfd8ca] rounded-2xl p-8 print:shadow-none print:border-0 print:p-2 ${fontClass}`}
            >
              <header
                className={`mb-4 pb-3 border-b-2 ${
                  selectedTemplate.headerAlign === 'center' ? 'text-center' : 'text-left'
                }`}
                style={{ borderColor: selectedTemplate.accentColor }}
              >
                <h2 className="text-2xl font-bold text-[#142822]">
                  {draft.fullName || 'Your Name'}
                </h2>
                {draft.headline && (
                  <p
                    className="text-xs font-semibold mt-0.5"
                    style={{ color: selectedTemplate.accentColor }}
                  >
                    {draft.headline}
                  </p>
                )}
                <p className="text-[11px] text-[#4a5953] mt-1">
                  {[draft.location, draft.phone, draft.email, draft.links]
                    .filter(Boolean)
                    .join('  |  ')}
                </p>
              </header>

              {selectedTemplate.sectionOrder.map((key) => renderSection(key))}
            </div>
          </div>
        </div>

        {/* Real People Reference Examples for This Template + Resume Craft Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 no-print">
          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#142822]">
                  Reference Resumes From Real Profiles
                </h3>
                <p className="text-xs text-[#4a5953]">
                  Inspect how high-scoring candidates structure bullets and link their LinkedIn/GitHub.
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => navigate('/showcase')}>
                Browse All References &rarr;
              </Button>
            </div>

            <div className="space-y-3">
              {relatedReferences.map((refItem) => (
                <div
                  key={refItem.id}
                  className="p-4 rounded-xl bg-[#faf8f5] border border-[#e6e0d4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#142822]">
                        {refItem.candidateName}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-[11px] font-bold">
                        {refItem.atsScore}%
                      </span>
                    </div>
                    <p className="text-xs text-[#4a5953] mt-0.5">{refItem.headline}</p>
                    <p className="text-xs text-[#142822] mt-1.5 italic">
                      &ldquo;{refItem.sampleBullets[0]}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {refItem.linkedinUrl && (
                      <a
                        href={refItem.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#e8f3ef] text-[#0f6b56] text-xs font-semibold hover:underline"
                      >
                        LinkedIn
                      </a>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setDraft(parseResumeTextToDraft(refItem.redactedResumeText));
                        setCustomLatex(null);
                      }}
                    >
                      Load Ref
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 bg-[#faf8f5]">
            <h3 className="font-editorial text-xl font-bold text-[#142822] mb-3">
              How to Craft an ATS-Passing Resume
            </h3>
            <div className="space-y-3">
              {WRITING_GUIDE_SECTIONS.map((guide) => (
                <div key={guide.title} className="pb-3 border-b border-[#e6e0d4] last:border-0 last:pb-0">
                  <h4 className="text-xs font-bold text-[#0f6b56] mb-1">{guide.title}</h4>
                  <p className="text-xs text-[#4a5953] leading-relaxed">{guide.body}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ResumeBuilder;
