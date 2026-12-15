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
  const [draft, setDraft] = useState<ResumeDraft>(initialSetup.draft);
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

  const plainText = useMemo(() => resumeDraftToPlainText(draft), [draft]);

  const liveAnalysis = useMemo(
    () =>
      runDeterministicAtsAnalysis({
        resumeId: 'builder-preview',
        fileName: `${draft.fullName || 'Resume'}_${selectedTemplate.id}.txt`,
        resumeText: plainText || 'Empty draft',
        targetRole: draft.headline || 'Full Stack Developer',
        experienceLevel,
        companyTier,
      }),
    [plainText, draft.fullName, draft.headline, selectedTemplate.id, experienceLevel, companyTier]
  );

  const handleSelectTemplate = (template: ResumeTemplateSpec) => {
    setSelectedTemplateId(template.id);
    setExperienceLevel(template.recommendedLevel);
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
    setAppliedFixes(fixes);
  };

  const handleRunFullCheck = async () => {
    if (plainText.trim().length < 60) {
      setError('Add at least 60 characters across your resume before running a full ATS check.');
      return;
    }
    try {
      setIsRunningCheck(true);
      setError('');
      const { resume } = await resumeService.analyzeText(
        plainText,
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

  const handleDownloadTxt = () => {
    const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(draft.fullName || 'resume').replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const fontClass =
    selectedTemplate.fontStyle === 'serif'
      ? 'font-serif'
      : selectedTemplate.fontStyle === 'monoHeader'
      ? 'font-sans'
      : 'font-sans';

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
            <p className="text-xs text-gray-800 leading-relaxed">{draft.summary}</p>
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
            <p className="text-xs text-gray-800 whitespace-pre-line">{draft.education}</p>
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
            <p className="text-xs text-gray-800 whitespace-pre-line leading-relaxed">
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
                  <div className="flex justify-between items-baseline text-xs font-semibold text-gray-900">
                    <span>
                      {exp.role || 'Role Title'}
                      {exp.company ? ` — ${exp.company}` : ''}
                    </span>
                    <span className="font-normal text-gray-600">{exp.period}</span>
                  </div>
                  {exp.location && (
                    <div className="text-[11px] italic text-gray-600 mb-1">{exp.location}</div>
                  )}
                  <ul className="list-disc pl-4 space-y-0.5">
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((b, bIdx) => (
                        <li key={bIdx} className="text-xs text-gray-800 leading-snug">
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
                  <div className="flex justify-between items-baseline text-xs font-semibold text-gray-900">
                    <span>
                      {proj.name || 'Project Name'}
                      {proj.tech ? (
                        <span className="font-normal text-gray-600"> | {proj.tech}</span>
                      ) : null}
                    </span>
                    {proj.link && (
                      <span className="font-normal text-[11px] text-blue-700">{proj.link}</span>
                    )}
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 mt-1">
                    {proj.bullets
                      .filter((b) => b.trim())
                      .map((b, bIdx) => (
                        <li key={bIdx} className="text-xs text-gray-800 leading-snug">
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
            <p className="text-xs text-gray-800 whitespace-pre-line">{draft.certifications}</p>
          </section>
        );
    }
  };

  return (
    <DashboardLayout>
      <div>
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 no-print">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold text-gray-900">Free ATS Resume Builder</h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                100% Free
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {incomingAnalysis
                ? `Loaded your parsed resume (${incomingAnalysis.fileName || 'uploaded file'}). Edit or auto-fix any issue and download your updated PDF/Word file.`
                : 'Choose from 10 top global ATS-tested templates, edit live, auto-fix issues, and export a clean PDF or Word file.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleApplyAutoFix}>
              <WrenchScrewdriverIcon className="h-4 w-4 mr-1.5" />
              Auto-Fix Issues
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setDraft(BLANK_DRAFT); setAppliedFixes([]); }}>
              <DocumentPlusIcon className="h-4 w-4 mr-1.5" />
              Start Blank
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setDraft(DEFAULT_RESUME_DRAFT); setAppliedFixes([]); }}>
              Load Sample
            </Button>
            <Button size="sm" variant="outline" onClick={handleDownloadWord}>
              <ArrowDownTrayIcon className="h-4 w-4 mr-1.5" />
              Word (.doc)
            </Button>
            <Button size="sm" variant="outline" onClick={handleDownloadTxt}>
              TXT
            </Button>
            <Button size="sm" variant="outline" onClick={() => window.print()}>
              <PrinterIcon className="h-4 w-4 mr-1.5" />
              Save PDF
            </Button>
            <Button size="sm" isLoading={isRunningCheck} onClick={handleRunFullCheck}>
              <SparklesIcon className="h-4 w-4 mr-1.5" />
              Re-Score Resume
            </Button>
          </div>
        </div>

        {appliedFixes.length > 0 && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl no-print">
            <div className="flex items-center gap-2 text-sm font-semibold text-green-900 mb-1.5">
              <CheckCircleIcon className="h-5 w-5 text-green-600" />
              <span>Auto-Fixes Applied (Review any [X%] placeholders before downloading)</span>
            </div>
            <ul className="list-disc pl-6 text-xs text-green-800 space-y-1">
              {appliedFixes.map((fix) => (
                <li key={fix}>{fix}</li>
              ))}
            </ul>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 no-print"
          >
            {error}
          </div>
        )}

        {/* Top 10 Global Templates Picker */}
        <Card className="mb-6 no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Top 10 Global ATS Templates
              </h2>
              <p className="text-xs text-gray-600">
                Single-column, machine-parseable layouts modeled after top university &amp; tech
                platforms.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <select
                aria-label="Experience Level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white"
              >
                <option value="fresher">Fresher (0–1 yrs)</option>
                <option value="mid">Mid-Level (2–5 yrs)</option>
                <option value="senior">Senior (5+ yrs)</option>
              </select>
              <select
                aria-label="Target Company Tier"
                value={companyTier}
                onChange={(e) => setCompanyTier(e.target.value as CompanyTier)}
                className="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white"
              >
                <option value="standard">Standard ATS</option>
                <option value="faang">FAANG / Big Tech</option>
              </select>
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
                    <span className="text-[11px] font-bold text-gray-400">#{idx + 1}</span>
                    {active && <CheckBadgeIcon className="h-4 w-4 text-blue-600" />}
                  </div>
                  <div className="text-sm font-semibold text-gray-900 leading-snug mb-1">
                    {tpl.name}
                  </div>
                  <div className="text-[11px] text-indigo-700 font-medium mb-1">
                    {tpl.platform}
                  </div>
                  <div className="text-[11px] text-gray-500 leading-tight">{tpl.bestFor}</div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Main Split: Editor + Live ATS Preview */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Editor */}
          <div className="xl:col-span-6 space-y-4 no-print">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">1. Contact &amp; Headline</h3>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    liveAnalysis.scores.overall >= 80
                      ? 'bg-green-100 text-green-800'
                      : liveAnalysis.scores.overall >= 65
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  Live ATS Score: {liveAnalysis.scores.overall}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  placeholder="Full Name"
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={draft.headline}
                  onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                  placeholder="Target Role (e.g. Full Stack Engineer)"
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  placeholder="Email Address"
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  placeholder="City, Country"
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={draft.links}
                  onChange={(e) => setDraft({ ...draft, links: e.target.value })}
                  placeholder="github.com/... | linkedin.com/in/..."
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div className="mt-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  placeholder="2–3 crisp sentences highlighting core stack and measurable impact..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">2. Experience</h3>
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
                  <div key={idx} className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                      className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
                    />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">3. Projects</h3>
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
                  <div key={idx} className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                          className="px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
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
                      className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-sm bg-white"
                    />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                4. Skills, Education &amp; Certifications
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Technical Skills
                  </label>
                  <textarea
                    rows={3}
                    value={draft.skills}
                    onChange={(e) => setDraft({ ...draft, skills: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Education</label>
                  <textarea
                    rows={2}
                    value={draft.education}
                    onChange={(e) => setDraft({ ...draft, education: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Certifications &amp; Achievements
                  </label>
                  <textarea
                    rows={2}
                    value={draft.certifications}
                    onChange={(e) => setDraft({ ...draft, certifications: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </Card>

            {/* Free Live Fix Coach inside Builder */}
            <ResumeFixChat
              analysis={liveAnalysis}
              onApplyAutoFix={handleApplyAutoFix}
              applyButtonLabel="Auto-Fix Draft Now"
            />
          </div>

          {/* Live Print-Ready Preview Sheet */}
          <div className="xl:col-span-6">
            <div
              className={`bg-white shadow-lg border border-gray-200 rounded-xl p-8 print:shadow-none print:border-0 print:p-2 ${fontClass}`}
            >
              <header
                className={`mb-4 pb-3 border-b-2 ${
                  selectedTemplate.headerAlign === 'center' ? 'text-center' : 'text-left'
                }`}
                style={{ borderColor: selectedTemplate.accentColor }}
              >
                <h2 className="text-2xl font-bold text-gray-900">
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
                <p className="text-[11px] text-gray-600 mt-1">
                  {[draft.location, draft.phone, draft.email, draft.links]
                    .filter(Boolean)
                    .join('  |  ')}
                </p>
              </header>

              {selectedTemplate.sectionOrder.map((key) => renderSection(key))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ResumeBuilder;
