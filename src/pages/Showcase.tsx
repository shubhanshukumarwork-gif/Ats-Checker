import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrophyIcon,
  ArrowTopRightOnSquareIcon,
  Squares2X2Icon,
  ShieldCheckIcon,
  CodeBracketIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import Navbar from '../components/common/Navbar';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import ResumePaperPreview from '../components/common/ResumePaperPreview';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';
import { showcaseService } from '../services/showcase';
import { TOP_10_RESUME_TEMPLATES, parseResumeTextToDraft } from '../data/resumeTemplates';
import { generateLatexFromDraft } from '../utils/latexGenerator';
import type { ResumeAnalysis, ShowcaseResume } from '../types';

const PAGE_BATCH_SIZE = 4;

const RESUME_CRAFT_GUIDE = [
  {
    heading: 'Why Single-Column LaTeX Beats Fancy Graphics',
    copy: 'Enterprise ATS parsers read PDFs left-to-right, top-to-bottom. Multi-column sidebars, skill progress bars, and icons frequently scramble text extraction. Every template in our studio uses clean single-column hierarchy.',
  },
  {
    heading: 'The Google XYZ Formula for Experience & Projects',
    copy: 'Replace passive duties ("Worked on backend routes") with concrete impact: "Accomplished [X] as measured by [Y metric], by doing [Z technology]". Even campus projects become standout when you report latency, users, or test coverage.',
  },
  {
    heading: 'Tailoring Keywords Without Stuffing',
    copy: 'Match exact terminology from your target job description inside your Technical Skills categories and weave top tools into 1–2 project bullets so both automated filters and human engineering managers see real context.',
  },
];

const Showcase: React.FC = () => {
  const { isAuthenticated, loginDemo } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<ShowcaseResume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [onlyRealProfiles, setOnlyRealProfiles] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<'formatted' | 'raw' | 'latex'>('formatted');
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

  const [ghUsername, setGhUsername] = useState('');
  const [ghRole, setGhRole] = useState('Full Stack Developer');
  const [ghLinkedin, setGhLinkedin] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setIsLoading(true);
        const list = await showcaseService.getShowcaseResumes();
        if (active) {
          setItems(list);
          if (list.length > 0) setSelectedId(list[0].id);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (onlyRealProfiles && !item.isRealProfile && !item.linkedinUrl && !item.githubUrl) {
        return false;
      }
      if (roleFilter !== 'all' && !item.targetRole.toLowerCase().includes(roleFilter)) {
        return false;
      }
      if (levelFilter === 'faang') return item.companyTier === 'faang';
      if (levelFilter !== 'all' && item.experienceLevel !== levelFilter) return false;
      return true;
    });
  }, [items, roleFilter, levelFilter, onlyRealProfiles]);

  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [roleFilter, levelFilter]);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || visibleCount >= filtered.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(filtered.length, prev + PAGE_BATCH_SIZE));
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [filtered.length, visibleCount]);

  const visibleItems = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const activeItem = useMemo(
    () => filtered.find((i) => i.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  const activeTemplate = useMemo(() => {
    if (!activeItem?.templateId) return TOP_10_RESUME_TEMPLATES[0];
    return (
      TOP_10_RESUME_TEMPLATES.find((t) => t.id === activeItem.templateId) ||
      TOP_10_RESUME_TEMPLATES[0]
    );
  }, [activeItem]);

  const activeDraft = useMemo(() => {
    if (!activeItem) return null;
    return parseResumeTextToDraft(activeItem.redactedResumeText);
  }, [activeItem]);

  const activeItemLatex = useMemo(() => {
    if (!activeDraft) return '';
    return generateLatexFromDraft(activeDraft, activeTemplate);
  }, [activeDraft, activeTemplate]);

  const handleOpenTemplateFresh = async (templateId: string) => {
    if (!isAuthenticated) {
      await loginDemo();
    }
    navigate(`/dashboard/builder?template=${encodeURIComponent(templateId)}`);
  };

  const handleUseInBuilder = async (entry: ShowcaseResume) => {
    if (!isAuthenticated) {
      await loginDemo();
    }
    const syntheticAnalysis: ResumeAnalysis = {
      id: `from-${entry.id}`,
      resumeId: entry.id,
      fileName: `${entry.candidateName.replace(/\s+/g, '_')}.txt`,
      targetRole: entry.targetRole,
      experienceLevel: entry.experienceLevel,
      companyTier: entry.companyTier,
      extractedText: entry.redactedResumeText,
      scores: {
        overall: entry.atsScore,
        keywordMatch: entry.atsScore,
        formatting: entry.atsScore,
        skills: entry.atsScore,
        experience: entry.atsScore,
        education: entry.atsScore,
      },
      keywords: {
        found: entry.standoutKeywords,
        missing: [],
        matchPercentage: 100,
      },
      suggestions: [],
      weakBulletPoints: [],
      createdAt: entry.createdAt,
    };
    const tplId = entry.templateId || 'jakes-overleaf';
    navigate(`/dashboard/builder?template=${encodeURIComponent(tplId)}`, {
      state: { fromAnalysis: syntheticAnalysis },
    });
  };

  const handleImportGitHub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ghUsername.trim()) return;
    try {
      setIsImporting(true);
      setImportStatus(null);
      if (!isAuthenticated) {
        await loginDemo();
      }
      const created = await showcaseService.importFromGitHub({
        username: ghUsername.trim(),
        targetRole: ghRole,
        linkedinUrl: ghLinkedin.trim() || undefined,
      });
      setItems((prev) => [created, ...prev.filter((x) => x.id !== created.id)]);
      setSelectedId(created.id);
      setGhUsername('');
      setGhLinkedin('');
      setImportStatus({
        type: 'success',
        text: `Imported ${created.candidateName} (${created.atsScore}% ATS) into the Reference Showcase!`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        text: (err as Error).message || 'Could not import public GitHub profile.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const content = (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c26d1f] mb-2">
            <TrophyIcon className="h-4 w-4" />
            <span>Reference Library ({filtered.length} Verified Examples)</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822]">
            Inspect actual formatted resumes &amp; launch their exact template.
          </h1>
          <p className="text-[#4a5953] mt-2 max-w-3xl text-sm sm:text-base">
            Every entry shows the real formatted resume sheet, the exact template name used, public
            LinkedIn/GitHub profiles, and 1-click access to rebuild with that template here or in
            Overleaf.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#e8f3ef] text-[#0f6b56] text-xs font-medium border border-[#cde3db] flex-shrink-0">
          <ShieldCheckIcon className="h-4 w-4" />
          <span>PII-Scrubbed &amp; Consent-First</span>
        </div>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4a5953] mr-1">Role:</span>
            {[
              { id: 'all', label: 'All Roles' },
              { id: 'full stack', label: 'Full Stack' },
              { id: 'backend', label: 'Backend / Systems' },
              { id: 'frontend', label: 'Frontend / QA' },
              { id: 'data', label: 'Data / ML' },
              { id: 'devops', label: 'DevOps' },
              { id: 'product', label: 'Product' },
              { id: 'mobile', label: 'Mobile' },
              { id: 'security', label: 'Security' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  roleFilter === tab.id
                    ? 'bg-[#0f6b56] text-white'
                    : 'bg-[#f3efe7] text-[#4a5953] hover:text-[#142822]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4a5953] mr-1">Track:</span>
            {[
              { id: 'all', label: 'All Levels' },
              { id: 'fresher', label: 'Fresher' },
              { id: 'mid', label: 'Mid-Level' },
              { id: 'senior', label: 'Senior' },
              { id: 'faang', label: 'FAANG' },
            ].map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setLevelFilter(lvl.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  levelFilter === lvl.id
                    ? 'bg-[#142822] text-white'
                    : 'bg-[#f3efe7] text-[#4a5953] hover:text-[#142822]'
                }`}
              >
                {lvl.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyRealProfiles((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                onlyRealProfiles
                  ? 'bg-[#e8f3ef] text-[#0f6b56] border-[#0f6b56]'
                  : 'bg-white text-[#4a5953] border-[#d6cfc2] hover:text-[#142822]'
              }`}
            >
              Verified Profiles Only
            </button>
          </div>
        </div>
      </Card>

      {/* Split Infinite Gallery + Actual Formatted Resume Sheet */}
      {isLoading ? (
        <div className="py-16 flex justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0f6b56]" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-[#4a5953]">No showcase resumes match that filter yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Infinite Scrollable Reference List */}
          <div className="lg:col-span-5 space-y-3">
            {visibleItems.map((item) => {
              const selected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition cursor-pointer ${
                    selected
                      ? 'bg-white border-[#0f6b56] ring-2 ring-[#0f6b56]/15 shadow-sm'
                      : 'bg-white border-[#e6e0d4] hover:border-[#b9c6bf]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#142822]">{item.candidateName}</h3>
                      <p className="text-xs text-[#4a5953] mt-0.5">{item.headline}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-xs font-bold flex-shrink-0">
                      {item.atsScore}%
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#4a5953]">
                    <span className="px-2 py-0.5 bg-[#f3efe7] rounded-md font-medium text-[#142822]">
                      Template: {item.templateName || activeTemplate.name}
                    </span>
                    <span className="capitalize">{item.experienceLevel}</span>
                    {item.companyTier === 'faang' && (
                      <span className="px-2 py-0.5 bg-amber-50 text-[#c26d1f] rounded-md font-semibold">
                        FAANG
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {visibleCount < filtered.length && (
              <div ref={loadMoreRef} className="pt-2 text-center">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setVisibleCount((prev) => Math.min(filtered.length, prev + PAGE_BATCH_SIZE))
                  }
                >
                  Load More References ({filtered.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </div>

          {/* Detail Inspector */}
          {activeItem && activeDraft && (
            <div className="lg:col-span-7 space-y-5 lg:sticky lg:top-24">
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#efeae0]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-editorial text-2xl font-bold text-[#142822]">
                        {activeItem.candidateName}
                      </h2>
                      <span className="px-3 py-0.5 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-xs font-bold">
                        {activeItem.atsScore}% ATS
                      </span>
                    </div>
                    <p className="text-sm text-[#4a5953] mt-1">{activeItem.headline}</p>

                    {/* Explicit Template Attribution + Direct Link */}
                    <div className="mt-3 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-[#faf8f5] border border-[#e6e0d4] text-xs">
                      <DocumentTextIcon className="h-4 w-4 text-[#0f6b56]" />
                      <span className="text-[#4a5953]">Template Used:</span>
                      <strong className="text-[#142822]">{activeTemplate.name}</strong>
                      <button
                        type="button"
                        onClick={() => void handleOpenTemplateFresh(activeTemplate.id)}
                        className="text-[#0f6b56] font-bold hover:underline ml-1 cursor-pointer"
                      >
                        Use Empty Template &rarr;
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      {activeItem.linkedinUrl && (
                        <a
                          href={activeItem.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#e8f3ef] text-[#0f6b56] text-xs font-semibold hover:bg-[#d8ece5] transition"
                        >
                          <span>Verified LinkedIn</span>
                          <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {activeItem.githubUrl && (
                        <a
                          href={activeItem.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f3efe7] text-[#142822] text-xs font-semibold hover:bg-[#e7e1d5] transition"
                        >
                          <span>Verified GitHub</span>
                          <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {!activeItem.linkedinUrl && !activeItem.githubUrl && (
                        <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#f3efe7] text-[#4a5953] text-xs font-medium">
                          Role Benchmark Sample (No personal profile linked)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <form
                      action="https://www.overleaf.com/docs"
                      method="post"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <input
                        type="hidden"
                        name="encoded_snip"
                        value={encodeURIComponent(activeItemLatex)}
                      />
                      <Button type="submit" size="sm" variant="outline">
                        Open in Overleaf
                      </Button>
                    </form>

                    <Button size="sm" onClick={() => void handleUseInBuilder(activeItem)}>
                      <Squares2X2Icon className="h-4 w-4 mr-1.5" />
                      Edit With AI Coach
                    </Button>
                  </div>
                </div>

                {/* Why It Scored High */}
                <div className="mt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0f6b56] mb-2">
                    Why This Resume Passes ATS Screening
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#142822]">
                    {activeItem.whyItScoredHigh.map((reason) => (
                      <li key={reason}>&bull; {reason}</li>
                    ))}
                  </ul>
                </div>

                {/* Standout Keywords */}
                <div className="mt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#4a5953] mb-2">
                    Standout Keywords Included
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeItem.standoutKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-full bg-[#f3efe7] text-[#142822] text-xs font-medium border border-[#e6e0d4]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Formatted Actual Resume Preview vs Raw Text vs LaTeX */}
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4a5953]">
                      Actual Formatted Resume Preview
                    </h4>
                    <div className="inline-flex bg-[#f3efe7] p-1 rounded-lg border border-[#e6e0d4] text-[11px]">
                      {[
                        { id: 'formatted', label: 'Formatted Resume' },
                        { id: 'raw', label: 'Extracted Text' },
                        { id: 'latex', label: 'LaTeX (.tex)' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() =>
                            setPreviewTab(tab.id as 'formatted' | 'raw' | 'latex')
                          }
                          className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                            previewTab === tab.id
                              ? 'bg-white text-[#142822] shadow-xs'
                              : 'text-[#4a5953]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {previewTab === 'formatted' ? (
                    <div className="bg-[#f3efe7] p-3 sm:p-4 rounded-2xl border border-[#e6e0d4]">
                      <ResumePaperPreview draft={activeDraft} template={activeTemplate} />
                    </div>
                  ) : previewTab === 'raw' ? (
                    <pre className="bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-4 text-xs text-[#142822] whitespace-pre-wrap font-sans leading-relaxed max-h-96 overflow-y-auto">
                      {activeItem.redactedResumeText}
                    </pre>
                  ) : (
                    <pre className="bg-[#142822] text-[#e8f3ef] rounded-xl p-4 text-xs font-mono leading-relaxed max-h-96 overflow-y-auto">
                      {activeItemLatex}
                    </pre>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Import Public GitHub Profile to Showcase */}
      <Card className="bg-[#f3efe7]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0f6b56] mb-1.5">
              <CodeBracketIcon className="h-4 w-4" />
              <span>Grow the Reference Library</span>
            </div>
            <h3 className="text-xl font-bold text-[#142822]">
              Analyze &amp; add any public GitHub profile README
            </h3>
            <p className="text-xs sm:text-sm text-[#4a5953] mt-1">
              Enter any public GitHub username whose profile README lists skills &amp; projects. Our
              ATS engine scores it and showcases profiles scoring 70%+ with proper attribution.
            </p>
          </div>

          <form onSubmit={handleImportGitHub} className="flex flex-col sm:flex-row gap-2.5 flex-1">
            <input
              type="text"
              value={ghUsername}
              onChange={(e) => setGhUsername(e.target.value)}
              placeholder="GitHub username"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-[#d6cfc2] text-sm outline-none focus:border-[#0f6b56]"
              required
            />
            <input
              type="text"
              value={ghRole}
              onChange={(e) => setGhRole(e.target.value)}
              placeholder="Target Role"
              className="sm:w-44 px-3.5 py-2.5 rounded-xl bg-white border border-[#d6cfc2] text-sm outline-none focus:border-[#0f6b56]"
            />
            <input
              type="url"
              value={ghLinkedin}
              onChange={(e) => setGhLinkedin(e.target.value)}
              placeholder="Optional LinkedIn URL"
              className="sm:w-48 px-3.5 py-2.5 rounded-xl bg-white border border-[#d6cfc2] text-sm outline-none focus:border-[#0f6b56]"
            />
            <Button type="submit" size="sm" isLoading={isImporting}>
              Analyze &amp; Add
            </Button>
          </form>
        </div>
        {importStatus && (
          <div
            role="status"
            className={`mt-4 p-3 rounded-xl text-xs font-medium border ${
              importStatus.type === 'success'
                ? 'bg-[#e8f3ef] border-[#cde3db] text-[#0f6b56]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {importStatus.text}
          </div>
        )}
      </Card>

      {/* Well-Crafted Resume Making Guide */}
      <Card>
        <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
          Field Guide
        </span>
        <h2 className="font-editorial text-2xl font-bold text-[#142822] mt-1 mb-5">
          How to apply these references when building your own resume
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESUME_CRAFT_GUIDE.map((item) => (
            <div key={item.heading} className="p-4 rounded-xl bg-[#faf8f5] border border-[#e6e0d4]">
              <h3 className="text-sm font-bold text-[#142822] mb-2">{item.heading}</h3>
              <p className="text-xs text-[#4a5953] leading-relaxed">{item.copy}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout>{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">{content}</main>
    </div>
  );
};

export default Showcase;
