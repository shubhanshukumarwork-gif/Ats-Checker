import React, { useEffect, useState } from 'react';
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
  Squares2X2Icon,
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
      <div>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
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
          <div className="flex flex-wrap gap-2 no-print">
            <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/dashboard/builder', { state: { fromAnalysis: analysis } })}
            >
              <Squares2X2Icon className="h-4 w-4 mr-1.5" />
              Fix in Builder
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <PrinterIcon className="h-4 w-4 mr-1.5" />
              Print / PDF
            </Button>
            <Button size="sm" onClick={handleDownloadReport}>
              <ArrowDownTrayIcon className="h-4 w-4 mr-1.5" />
              Download Report
            </Button>
          </div>
        </div>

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
              <Button
                size="sm"
                className="no-print flex-shrink-0"
                onClick={() => navigate('/dashboard/builder', { state: { fromAnalysis: analysis } })}
              >
                Rebuild in Top 10 Templates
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
          <ResumeFixChat resumeId={analysis.resumeId} analysis={analysis} />
        </div>

        {/* Keyword Analysis */}
        <div className="mb-8">
          <KeywordAnalysis keywords={analysis.keywords} />
        </div>

        {/* Suggestions */}
        <Suggestions
          suggestions={analysis.suggestions}
          weakBulletPoints={analysis.weakBulletPoints}
        />
      </div>
    </DashboardLayout>
  );
};

export default ResumeResults;
