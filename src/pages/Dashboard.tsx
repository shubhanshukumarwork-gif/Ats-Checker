import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  ChartBarIcon,
  ClockIcon,
  SparklesIcon,
  MagnifyingGlassIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileUploader from '../components/common/FileUploader';
import ResumeHistory from '../components/dashboard/ResumeHistory';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { resumeService } from '../services/resume';
import type { CompanyTier, ExperienceLevel, Resume } from '../types';

export type DashboardMode = 'overview' | 'resumes' | 'analytics';

interface DashboardProps {
  mode?: DashboardMode;
}

const SAMPLE_RESUME_TEXT = `Shubhanshu Kumar Arya
Ghaziabad, India | +91 7307959612 | shubhanshu.kumar.work@gmail.com | github.com/shubhanshukumarwork-gif

SUMMARY
Computer Science undergraduate building full-stack web applications with React.js, TypeScript, Node.js, Express.js, MongoDB, and MySQL.

TECHNICAL SKILLS
Languages: TypeScript, JavaScript, C++, SQL, HTML5, CSS3
Frontend: React.js, Next.js, Tailwind CSS, Vite, Recharts
Backend: Node.js, Express.js, REST APIs, JWT Authentication, MongoDB, MySQL
Testing & Tools: Git, GitHub, Jest, Postman, Docker

EXPERIENCE
Web Development Intern | Wemizy | Feb 2026 - Apr 2026
- Developed 5+ Next.js admin dashboard views connected to 10+ MySQL-backed REST endpoints, cutting manual lookup effort.
- Resolved 25+ UI, integration, and slow-loading defects across core pages, adding Jest unit tests to keep production workflows stable.
- Worked on various sprint tasks and helped team with code reviews.

EDUCATION
B.Tech in Computer Science | KIET Group of Institutions | 2023 - May 2027`;

const TARGET_ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Data / ML Engineer',
  'General Software Engineer',
];

const Dashboard: React.FC<DashboardProps> = ({ mode = 'overview' }) => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  // Analyzer controls
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('fresher');
  const [companyTier, setCompanyTier] = useState<CompanyTier>('standard');
  const [jobDescription, setJobDescription] = useState('');
  const [pastedText, setPastedText] = useState('');

  // Search / filter for My Resumes view
  const [searchQuery, setSearchQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState<'all' | 'high' | 'needs_work'>('all');

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadResumes = async () => {
      try {
        setIsLoadingHistory(true);
        const list = await resumeService.getResumes();
        if (active) setResumes(list);
      } catch (err) {
        if (active) setError((err as Error).message || 'Failed to load resumes.');
      } finally {
        if (active) setIsLoadingHistory(false);
      }
    };
    void loadResumes();
    return () => {
      active = false;
    };
  }, []);

  const handleFileSelect = async (file: File) => {
    try {
      setIsAnalyzing(true);
      setError('');
      const { resume } = await resumeService.uploadResume(file, {
        targetRole,
        jobDescription,
        experienceLevel,
        companyTier,
      });
      setResumes((prev) => [resume, ...prev]);
      navigate(`/results/${resume.id}`);
    } catch (err) {
      setError((err as Error).message || 'Failed to process resume.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzePastedText = async (textToAnalyze: string, fileName: string) => {
    try {
      setIsAnalyzing(true);
      setError('');
      const { resume } = await resumeService.analyzeText(textToAnalyze, fileName, {
        targetRole,
        jobDescription,
        experienceLevel,
        companyTier,
      });
      setResumes((prev) => [resume, ...prev]);
      navigate(`/results/${resume.id}`);
    } catch (err) {
      setError((err as Error).message || 'Failed to analyze resume text.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteResume = async (id: string) => {
    try {
      setError('');
      await resumeService.deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError((err as Error).message || 'Failed to delete resume.');
    }
  };

  const averageScore = useMemo(() => {
    if (resumes.length === 0) return 0;
    const sum = resumes.reduce((acc, r) => acc + r.atsScore, 0);
    return Math.round(sum / resumes.length);
  }, [resumes]);

  const bestScore = useMemo(() => {
    if (resumes.length === 0) return 0;
    return Math.max(...resumes.map((r) => r.atsScore));
  }, [resumes]);

  const filteredResumes = useMemo(() => {
    return resumes.filter((resume) => {
      const matchesQuery =
        !searchQuery.trim() ||
        resume.fileName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        (resume.targetRole || '').toLowerCase().includes(searchQuery.trim().toLowerCase());

      if (!matchesQuery) return false;
      if (scoreFilter === 'high') return resume.atsScore >= 80;
      if (scoreFilter === 'needs_work') return resume.atsScore < 80;
      return true;
    });
  }, [resumes, searchQuery, scoreFilter]);

  const trendData = useMemo(() => {
    return [...resumes]
      .reverse()
      .map((r, index) => ({
        label: `#${index + 1} ${r.fileName.slice(0, 14)}`,
        score: r.atsScore,
      }));
  }, [resumes]);

  const stats = [
    {
      label: 'Resumes Checked',
      value: resumes.length,
      icon: DocumentTextIcon,
      color: 'bg-[#e8f3ef] text-[#0f6b56]',
    },
    {
      label: 'Average Score',
      value: resumes.length > 0 ? `${averageScore}%` : '—',
      icon: ChartBarIcon,
      color: 'bg-[#f3efe7] text-[#142822]',
    },
    {
      label: mode === 'analytics' ? 'Best Score' : 'Last Upload',
      value:
        mode === 'analytics'
          ? resumes.length > 0
            ? `${bestScore}%`
            : '—'
          : resumes.length > 0
          ? new Date(resumes[0].uploadDate).toLocaleDateString()
          : 'N/A',
      icon: ClockIcon,
      color: 'bg-amber-50 text-[#c26d1f]',
    },
  ];

  const pageTitle =
    mode === 'resumes' ? 'My Resumes' : mode === 'analytics' ? 'Analytics' : 'Dashboard';

  return (
    <DashboardLayout>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0f6b56] mb-1">
              Resume Studio
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822]">
              {pageTitle}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/dashboard/builder')}
            >
              <Squares2X2Icon className="h-4 w-4 mr-1.5" />
              Top 10 Resume Builder
            </Button>
            {mode !== 'overview' && (
              <Button size="sm" onClick={() => navigate('/dashboard')}>
                Analyze New Resume
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div
                    className={`w-11 h-11 ${stat.color} rounded-xl flex items-center justify-center`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Analytics Chart View */}
        {mode === 'analytics' && (
          <Card className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">ATS Score Trend</h2>
            <p className="text-sm text-gray-600 mb-6">
              Track how your resume ATS score improves across revisions.
            </p>
            {trendData.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                Upload or analyze at least one resume to see score analytics.
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#4f46e5"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#scoreFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        )}

        {/* Upload & Analyze Section */}
        {mode === 'overview' && (
          <Card className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Analyze Resume</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Calibrated by experience level and target company tier (100% free).
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                isLoading={isAnalyzing}
                onClick={() =>
                  handleAnalyzePastedText(SAMPLE_RESUME_TEXT, 'Sample_FullStack_Resume.txt')
                }
              >
                <SparklesIcon className="h-4 w-4 mr-1.5" />
                Try Sample Resume
              </Button>
            </div>

            {/* Role, Experience Level, Company Tier */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label
                  htmlFor="target-role"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Target Role
                </label>
                <select
                  id="target-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                >
                  {TARGET_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="experience-level"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Experience Level
                </label>
                <select
                  id="experience-level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                >
                  <option value="fresher">Fresher / Student (0–1 yrs)</option>
                  <option value="mid">Mid-Level (2–5 yrs)</option>
                  <option value="senior">Senior / Lead (5+ yrs)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="company-tier"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Target Company Tier
                </label>
                <select
                  id="company-tier"
                  value={companyTier}
                  onChange={(e) => setCompanyTier(e.target.value as CompanyTier)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                >
                  <option value="standard">Standard / Startup (70–75%+ Pass)</option>
                  <option value="faang">FAANG / Big Tech (80%+ Strict XYZ)</option>
                </select>
              </div>
            </div>

            {companyTier === 'faang' && (
              <div className="mb-4 p-3.5 bg-[#e8f3ef] border border-[#cde3db] rounded-xl text-xs text-[#142822]">
                <strong>FAANG Calibration Active:</strong> Evaluates Google XYZ impact bullets,
                DSA/System Design/Testing keywords, and strict 1-page density (80%+ pass bar).
              </div>
            )}

            <div className="mb-6">
              <label
                htmlFor="job-description"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Target Job Description (Optional — recommended for highest accuracy)
              </label>
              <textarea
                id="job-description"
                rows={2}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste key responsibilities or required skills from the job posting..."
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              />
            </div>

            {/* Mode Switcher */}
            <div className="flex space-x-2 mb-4 border-b border-gray-200 pb-3">
              <button
                type="button"
                onClick={() => setInputMode('file')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  inputMode === 'file'
                    ? 'bg-[#0f6b56] text-white'
                    : 'text-[#4a5953] hover:bg-[#f3efe7]'
                }`}
              >
                Upload PDF / DOCX
              </button>
              <button
                type="button"
                onClick={() => setInputMode('text')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  inputMode === 'text'
                    ? 'bg-[#0f6b56] text-white'
                    : 'text-[#4a5953] hover:bg-[#f3efe7]'
                }`}
              >
                Paste Resume Text
              </button>
            </div>

            {inputMode === 'file' ? (
              <FileUploader onFileSelect={handleFileSelect} isUploading={isAnalyzing} />
            ) : (
              <div className="space-y-4">
                <textarea
                  rows={8}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste your full resume text here (minimum 60 characters)..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                />
                <div className="flex justify-end">
                  <Button
                    isLoading={isAnalyzing}
                    disabled={pastedText.trim().length < 60}
                    onClick={() => handleAnalyzePastedText(pastedText, 'Pasted_Resume.txt')}
                  >
                    Analyze Text
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Filter Controls for My Resumes */}
        {mode === 'resumes' && (
          <Card className="mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by file name or target role..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                />
              </div>
              <select
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value as 'all' | 'high' | 'needs_work')}
                className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-600 outline-none"
              >
                <option value="all">All Scores</option>
                <option value="high">Strong (80%+)</option>
                <option value="needs_work">Needs Work (&lt;80%)</option>
              </select>
            </div>
          </Card>
        )}

        {/* Resume History */}
        {isLoadingHistory ? (
          <Card>
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          </Card>
        ) : (
          <ResumeHistory
            resumes={mode === 'resumes' ? filteredResumes : resumes}
            onDelete={handleDeleteResume}
            title={mode === 'resumes' ? 'Filtered Resumes' : 'Resume History'}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
