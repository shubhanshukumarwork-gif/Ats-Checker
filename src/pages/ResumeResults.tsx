import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  ChartBarIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  CpuChipIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import ScoreChart from '../components/results/ScoreChart';
import ScoreCard from '../components/results/ScoreCard';
import KeywordAnalysis from '../components/results/KeywordAnalysis';
import Suggestions from '../components/results/Suggestions';
import ResumeFixChat from '../components/results/ResumeFixChat';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { resumeService } from '../services/resume';
import {
  applyAutoFixesToDraft,
  buildResumeWordDocBlob,
  parseResumeTextToDraft,
} from '../data/resumeTemplates';
import { showcaseService } from '../services/showcase';
import type { ResumeAnalysis } from '../types';

function formatTextReport(analysis: ResumeAnalysis): string {
  const lines: string[] = [
    'ATSCHECKER — RESUME OPTIMIZATION REPORT',
    '=======================================',
    `File: ${analysis.fileName || analysis.resumeId}`,
    `Analyzed: ${new Date(analysis.createdAt).toLocaleString()}`,
    analysis.targetRole ? `Target Role: ${analysis.targetRole}` : '',
    analysis.experienceLevel ? `Experience Level: ${analysis.experienceLevel}` : '',
    analysis.companyTier ? `Company Tier: ${analysis.companyTier}` : '',
    `Engine: ${analysis.analysisSource === 'gemini' ? 'Gemini AI' : 'ATS Parser Engine'}`,
    '',
    analysis.passVerdict
      ? `PASS VERDICT: ${analysis.passVerdict.label} (Target ${analysis.passVerdict.threshold}%+)`
      : '',
    '',
    'SCORE BREAKDOWN',
    `Overall ATS Score: ${analysis.scores.overall}%`,
    `- Keyword Match: ${analysis.scores.keywordMatch}%`,
    `- Formatting:    ${analysis.scores.formatting}%`,
    `- Skills:        ${analysis.scores.skills}%`,
    `- Experience:    ${analysis.scores.experience}%`,
    `- Education:     ${analysis.scores.education}%`,
    '',
    analysis.summary ? `SUMMARY\n${analysis.summary}\n` : '',
    `FOUND KEYWORDS (${analysis.keywords.found.length})`,
    analysis.keywords.found.join(', ') || 'None',
    '',
    `MISSING KEYWORDS (${analysis.keywords.missing.length})`,
    analysis.keywords.missing.join(', ') || 'None',
    '',
    'PRIORITIZED SUGGESTIONS',
    ...analysis.suggestions.map(
      (s, i) => `${i + 1}. [${s.priority.toUpperCase()}] ${s.title} (${s.category})\n   ${s.description}`
    ),
  ];

  if (analysis.weakBulletPoints.length > 0) {
    lines.push(
      '',
      'WEAK BULLET POINTS TO STRENGTHEN',
      ...analysis.weakBulletPoints.map((b, i) => `${i + 1}. ${b}`)
    );
  }

  return lines.filter((l) => l !== undefined).join('\n');
}

const ResumeResults: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadFixedVersion, setDownloadFixedVersion] = useState(true);
  const [shareLinkedin, setShareLinkedin] = useState('');
  const [shareGithub, setShareGithub] = useState('');
  const [shareName, setShareName] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        setIsLoading(true);
        setError('');
        const data = await resumeService.getResumeAnalysis(id);
        if (active) setAnalysis(data);
      } catch (err) {
        if (active) setError((err as Error).message || 'Resume analysis not found');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const parsedDraft = useMemo(() => {
    if (!analysis) return null;
    const rawText = analysis.extractedText || analysis.extractedTextSnippet || '';
    return parseResumeTextToDraft(rawText, analysis);
  }, [analysis]);

  const fixedResult = useMemo(() => {
    if (!parsedDraft || !analysis) return null;
    return applyAutoFixesToDraft(parsedDraft, analysis);
  }, [parsedDraft, analysis]);

  const activeDownloadDraft = downloadFixedVersion
    ? fixedResult?.fixedDraft || parsedDraft
    : parsedDraft;

  const openAutoFixBuilder = () => {
    if (!analysis) return;
    navigate('/dashboard/builder', {
      state: { fromAnalysis: analysis, autoFix: true },
    });
  };

  const handleDownloadResumeDoc = () => {
    if (!activeDownloadDraft || !analysis) return;
    const blob = buildResumeWordDocBlob(activeDownloadDraft);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (analysis.fileName || 'resume').replace(/\.[^.]+$/, '');
    link.href = url;
    link.download = `${safeName}${downloadFixedVersion ? '-ats-fixed' : '-scored'}.doc`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadResumePdf = () => {
    window.print();
  };

  const handleShareToShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analysis) return;
    try {
      setIsSharing(true);
      setShareStatus(null);
      await showcaseService.submitToShowcase({
        resumeId: analysis.resumeId,
        displayName: shareName.trim() || undefined,
        headline: analysis.targetRole || 'Software Engineer',
        linkedinUrl: shareLinkedin.trim() || undefined,
        githubUrl: shareGithub.trim() || undefined,
        analysis,
      });
      setShareStatus({
        type: 'success',
        text: 'Published (with email & phone scrubbed) to the Top Resumes Showcase!',
      });
    } catch (err) {
      setShareStatus({
        type: 'error',
        text: (err as Error).message || 'Unable to publish to showcase.',
      });
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownloadReport = () => {
    if (!analysis) return;
    const report = formatTextReport(analysis);
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (analysis.fileName || 'resume').replace(/\.[^.]+$/, '');
    link.href = url;
    link.download = `${safeName}-ats-report.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!analysis || error) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">{error || 'Resume analysis not found'}</p>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </DashboardLayout>
    );
  }

  const verdict = analysis.passVerdict;
  const verdictStyles =
    verdict?.status === 'strong_pass'
      ? 'bg-green-50 border-green-200 text-green-900'
      : verdict?.status === 'borderline'
      ? 'bg-yellow-50 border-yellow-200 text-yellow-900'
      : 'bg-red-50 border-red-200 text-red-900';

  return (
    <DashboardLayout>
      {/* Interactive Results Dashboard (hidden when printing the Resume PDF) */}
      <div className="no-print">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">Resume Analysis</h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                {analysis.analysisSource === 'gemini' ? 'Gemini AI' : 'ATS Engine'}
              </span>
              {analysis.experienceLevel && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">
                  {analysis.experienceLevel}
                </span>
              )}
              {analysis.companyTier === 'faang' && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700">
                  FAANG Calibrated
                </span>
              )}
              {analysis.targetRole && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                  {analysis.targetRole}
                </span>
              )}
            </div>
            <p className="text-gray-600">
              {analysis.fileName ? `${analysis.fileName} • ` : ''}
              Analyzed on {new Date(analysis.createdAt).toLocaleDateString()}
              {analysis.wordCount ? ` • ${analysis.wordCount} words` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            <Button size="sm" onClick={openAutoFixBuilder}>
              <WrenchScrewdriverIcon className="h-4 w-4 mr-1.5" />
              1-Click Auto-Fix &amp; Edit
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadResumePdf}>
              <PrinterIcon className="h-4 w-4 mr-1.5" />
              Download Resume (PDF)
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadResumeDoc}>
              <ArrowDownTrayIcon className="h-4 w-4 mr-1.5" />
              Download Resume (.doc)
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownloadReport}>
              Audit Report (.txt)
            </Button>
          </div>
        </div>

        {/* Download Actual Scored / Fixed Resume Bar */}
        <Card className="mb-6 bg-[#e8f3ef] border-[#cde3db]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#142822]">
                Download Your Actual Resume File
              </h2>
              <p className="text-xs text-[#4a5953] mt-0.5">
                Choose whether to download your original parsed resume or the auto-fixed version
                with strengthened bullets and missing keywords included.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-white p-1 border border-[#d6e4de] text-xs">
                <button
                  type="button"
                  onClick={() => setDownloadFixedVersion(true)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                    downloadFixedVersion ? 'bg-[#0f6b56] text-white' : 'text-[#4a5953]'
                  }`}
                >
                  Auto-Fixed Resume
                </button>
                <button
                  type="button"
                  onClick={() => setDownloadFixedVersion(false)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                    !downloadFixedVersion ? 'bg-[#0f6b56] text-white' : 'text-[#4a5953]'
                  }`}
                >
                  Original Parsed
                </button>
              </div>
              <Button size="sm" onClick={handleDownloadResumePdf}>
                <PrinterIcon className="h-4 w-4 mr-1" />
                Save PDF
              </Button>
              <Button size="sm" variant="outline" onClick={handleDownloadResumeDoc}>
                <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                Word (.doc)
              </Button>
            </div>
          </div>
        </Card>

        {/* Pass / Shortlist Verdict */}
        {verdict && (
          <Card className={`mb-8 border ${verdictStyles}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider opacity-75 mb-1">
                  ATS Pass Readiness (Target {verdict.threshold}%+)
                </div>
                <h2 className="text-2xl font-bold">{verdict.label}</h2>
                <p className="text-sm mt-1 opacity-90">{verdict.summary}</p>
              </div>
              <Button size="sm" className="flex-shrink-0" onClick={openAutoFixBuilder}>
                <WrenchScrewdriverIcon className="h-4 w-4 mr-1.5" />
                Auto-Fix &amp; Edit Resume
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
              {verdict.checklist.map((item) => (
                <div
                  key={item.label}
                  className="bg-white/85 rounded-lg p-3 border border-black/5 flex items-start gap-2.5"
                >
                  {item.passed ? (
                    <CheckCircleIcon className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <ExclamationCircleIcon className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-gray-900">{item.label}</div>
                    <div className="text-xs text-gray-600 mt-0.5">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Summary & Detected Sections */}
        {(analysis.summary || (analysis.sectionsDetected && analysis.sectionsDetected.length > 0)) && (
          <Card className="mb-8">
            {analysis.summary && <p className="text-gray-700 mb-3">{analysis.summary}</p>}
            {analysis.sectionsDetected && analysis.sectionsDetected.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 mr-1">
                  Sections Detected:
                </span>
                {analysis.sectionsDetected.map((section) => (
                  <span
                    key={section}
                    className="px-2.5 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
                  >
                    {section}
                  </span>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Overall Score */}
        <div className="mb-8">
          <ScoreChart score={analysis.scores.overall} />
        </div>

        {/* Individual Scores */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Score Breakdown</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <ScoreCard
              label="Keyword Match"
              score={analysis.scores.keywordMatch}
              icon={<DocumentTextIcon className="h-5 w-5" />}
            />
            <ScoreCard
              label="Formatting"
              score={analysis.scores.formatting}
              icon={<ChartBarIcon className="h-5 w-5" />}
            />
            <ScoreCard
              label="Skills"
              score={analysis.scores.skills}
              icon={<CpuChipIcon className="h-5 w-5" />}
            />
            <ScoreCard
              label="Experience"
              score={analysis.scores.experience}
              icon={<BriefcaseIcon className="h-5 w-5" />}
            />
            <ScoreCard
              label="Education"
              score={analysis.scores.education}
              icon={<AcademicCapIcon className="h-5 w-5" />}
            />
          </div>
        </div>

        {/* Free AI Resume Fix Assistant */}
        <div className="mb-8">
          <ResumeFixChat
            resumeId={analysis.resumeId}
            analysis={analysis}
            onApplyAutoFix={openAutoFixBuilder}
            applyButtonLabel="1-Click Auto-Fix in Builder"
          />
        </div>

        {/* Keyword Analysis */}
        <div className="mb-8">
          <KeywordAnalysis keywords={analysis.keywords} />
        </div>

        {/* Suggestions */}
        <div className="mb-8">
          <Suggestions
            suggestions={analysis.suggestions}
            weakBulletPoints={analysis.weakBulletPoints}
            onFixInBuilder={openAutoFixBuilder}
          />
        </div>

        {/* Opt-In Community Showcase Submission (only unlocked for 80%+ resumes) */}
        {analysis.scores.overall >= 80 && (
          <Card className="bg-[#f3efe7]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
                  80%+ Milestone Unlocked
                </span>
                <h3 className="font-editorial text-xl font-bold text-[#142822] mt-1">
                  Inspire other job seekers in the Top Resumes Showcase
                </h3>
                <p className="text-xs sm:text-sm text-[#4a5953] mt-1">
                  Optionally publish a PII-scrubbed copy (your phone &amp; email are removed
                  automatically) with your LinkedIn or GitHub profile so learners can see what
                  works and connect with you.
                </p>
              </div>

              <form onSubmit={handleShareToShowcase} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                <input
                  type="text"
                  value={shareName}
                  onChange={(e) => setShareName(e.target.value)}
                  placeholder="Display Name"
                  className="px-3 py-2 rounded-xl bg-white border border-[#d6cfc2] text-sm outline-none focus:border-[#0f6b56]"
                />
                <input
                  type="url"
                  value={shareLinkedin}
                  onChange={(e) => setShareLinkedin(e.target.value)}
                  placeholder="LinkedIn URL (optional)"
                  className="px-3 py-2 rounded-xl bg-white border border-[#d6cfc2] text-sm outline-none focus:border-[#0f6b56]"
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={shareGithub}
                    onChange={(e) => setShareGithub(e.target.value)}
                    placeholder="GitHub URL (opt.)"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-[#d6cfc2] text-sm outline-none focus:border-[#0f6b56]"
                  />
                  <Button type="submit" size="sm" isLoading={isSharing}>
                    Share
                  </Button>
                </div>
              </form>
            </div>
            {shareStatus && (
              <div
                role="status"
                className={`mt-4 p-3 rounded-xl text-xs font-medium border ${
                  shareStatus.type === 'success'
                    ? 'bg-[#e8f3ef] border-[#cde3db] text-[#0f6b56]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {shareStatus.text}{' '}
                {shareStatus.type === 'success' && (
                  <button
                    type="button"
                    onClick={() => navigate('/showcase')}
                    className="underline font-bold ml-1 cursor-pointer"
                  >
                    View Showcase &rarr;
                  </button>
                )}
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Print-Only ATS Resume Sheet (so "Download Resume (PDF)" prints ONLY the clean resume) */}
      {activeDownloadDraft && (
        <div className="hidden print:block bg-white p-6 font-serif text-gray-900">
          <header className="text-center border-b-2 border-gray-900 pb-3 mb-4">
            <h1 className="text-2xl font-bold">{activeDownloadDraft.fullName}</h1>
            {activeDownloadDraft.headline && (
              <p className="text-xs font-semibold text-gray-700 mt-0.5">
                {activeDownloadDraft.headline}
              </p>
            )}
            <p className="text-xs text-gray-600 mt-1">
              {[
                activeDownloadDraft.location,
                activeDownloadDraft.phone,
                activeDownloadDraft.email,
                activeDownloadDraft.links,
              ]
                .filter(Boolean)
                .join('  |  ')}
            </p>
          </header>

          {activeDownloadDraft.summary.trim() && (
            <section className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-900 pb-0.5 mb-1.5">
                Summary
              </h2>
              <p className="text-xs leading-relaxed">{activeDownloadDraft.summary}</p>
            </section>
          )}

          {activeDownloadDraft.skills.trim() && (
            <section className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-900 pb-0.5 mb-1.5">
                Technical Skills
              </h2>
              <p className="text-xs whitespace-pre-line leading-relaxed">
                {activeDownloadDraft.skills}
              </p>
            </section>
          )}

          {activeDownloadDraft.experience.length > 0 && (
            <section className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-900 pb-0.5 mb-2">
                Experience
              </h2>
              <div className="space-y-2.5">
                {activeDownloadDraft.experience.map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>
                        {exp.role}
                        {exp.company ? ` — ${exp.company}` : ''}
                      </span>
                      <span className="font-normal text-gray-600">{exp.period}</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 mt-1">
                      {exp.bullets
                        .filter((b) => b.trim())
                        .map((b, bIdx) => (
                          <li key={bIdx} className="text-xs leading-snug">
                            {b}
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeDownloadDraft.projects.length > 0 && (
            <section className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-900 pb-0.5 mb-2">
                Projects
              </h2>
              <div className="space-y-2.5">
                {activeDownloadDraft.projects.map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>
                        {proj.name}
                        {proj.tech ? ` | ${proj.tech}` : ''}
                      </span>
                      <span className="font-normal text-gray-600">{proj.link}</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 mt-1">
                      {proj.bullets
                        .filter((b) => b.trim())
                        .map((b, bIdx) => (
                          <li key={bIdx} className="text-xs leading-snug">
                            {b}
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeDownloadDraft.education.trim() && (
            <section className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-900 pb-0.5 mb-1.5">
                Education
              </h2>
              <p className="text-xs whitespace-pre-line">{activeDownloadDraft.education}</p>
            </section>
          )}

          {activeDownloadDraft.certifications.trim() && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-900 pb-0.5 mb-1.5">
                Certifications
              </h2>
              <p className="text-xs whitespace-pre-line">{activeDownloadDraft.certifications}</p>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default ResumeResults;
