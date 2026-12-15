import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  DocumentMagnifyingGlassIcon,
  Squares2X2Icon,
  WrenchScrewdriverIcon,
  TrophyIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import ResumePaperPreview from '../common/ResumePaperPreview';
import { CURATED_SHOWCASE_RESUMES } from '../../data/showcaseResumes';
import {
  DEFAULT_RESUME_DRAFT,
  TOP_10_RESUME_TEMPLATES,
  parseResumeTextToDraft,
} from '../../data/resumeTemplates';
import { generateLatexFromDraft } from '../../utils/latexGenerator';
import { openInOverleaf } from '../../utils/overleaf';
import { useAuth } from '../../contexts/AuthContext';

const steps = [
  {
    icon: DocumentMagnifyingGlassIcon,
    step: '01',
    title: 'Upload & Calibrate Honestly',
    description:
      'Pick Fresher, Mid-Level, or Senior—plus Standard or FAANG tier—and optionally paste the job description so keywords match your real target.',
  },
  {
    icon: WrenchScrewdriverIcon,
    step: '02',
    title: 'Fix Mistakes With Live AI Coach',
    description:
      'As you edit, our live coach catches weak phrasing, missing metrics, and missing keywords step by step—fixing bullets in 1 click.',
  },
  {
    icon: Squares2X2Icon,
    step: '03',
    title: 'Build Locally or Open in Overleaf',
    description:
      'Pick any of 10 global single-column templates right below, customize visually or in LaTeX, open directly in Overleaf, and export clean PDF.',
  },
];

const Features: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginDemo } = useAuth();
  const featuredResumes = CURATED_SHOWCASE_RESUMES.slice(0, 3);

  const handleOpenTemplate = async (templateId: string) => {
    try {
      if (!isAuthenticated) {
        await loginDemo();
      }
      navigate(`/dashboard/builder?template=${encodeURIComponent(templateId)}`);
    } catch {
      navigate('/login');
    }
  };

  return (
    <>
      {/* How It Works + Editorial Studio Illustration */}
      <section id="how-it-works" className="py-20 bg-white border-b border-[#e6e0d4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
                Practical Workflow
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mt-2">
                Three steps from rough draft to shortlist-ready.
              </h2>
              <p className="text-[#4a5953] mt-3 text-base sm:text-lg leading-relaxed">
                No vague percentages or locked paywalls—just transparent checks, real-time mistake
                guidance while you type, and authentic LaTeX templates used by engineers worldwide.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#e6e0d4] shadow-sm bg-[#faf8f5]">
                <img
                  src="/images/studio-desk.jpg"
                  alt="ATSChecker editorial resume workspace desk with clean resume layout"
                  className="w-full h-64 sm:h-72 object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} hover className="bg-[#faf8f5]">
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#e8f3ef] text-[#0f6b56] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-editorial text-2xl font-bold text-[#cfc8b8]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#142822] mb-2">{item.title}</h3>
                  <p className="text-sm text-[#4a5953] leading-relaxed">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top 10 Interactive Visual Templates Right on the Home Page */}
      <section id="templates-overview" className="py-20 bg-[#faf8f5] border-b border-[#e6e0d4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
                Click Any Template to Start Editing
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mt-2">
                Top 10 ATS-tested templates—with live previews.
              </h2>
              <p className="text-[#4a5953] mt-3">
                Click any template card below to open that exact template directly in our interactive
                Builder (with live AI mistake watching) or launch it in Overleaf.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {TOP_10_RESUME_TEMPLATES.map((tpl, idx) => {
              const previewDraft = {
                ...DEFAULT_RESUME_DRAFT,
                headline: tpl.starterDraft.headline || DEFAULT_RESUME_DRAFT.headline,
                skills: tpl.starterDraft.skills || DEFAULT_RESUME_DRAFT.skills,
              };
              return (
                <div
                  key={tpl.id}
                  className="group bg-white rounded-2xl border border-[#e6e0d4] p-3 hover:border-[#0f6b56] hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() => void handleOpenTemplate(tpl.id)}
                    className="text-left w-full cursor-pointer"
                  >
                    <div className="relative mb-3 rounded-xl bg-[#f3efe7] p-2 overflow-hidden border border-[#e6e0d4]">
                      <ResumePaperPreview draft={previewDraft} template={tpl} compact />
                      <div className="absolute inset-0 bg-[#142822]/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                        <span className="px-3.5 py-1.5 rounded-xl bg-[#0f6b56] text-white text-xs font-semibold shadow">
                          Edit in Studio &rarr;
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] font-bold text-[#0f6b56] mb-0.5">
                      #{idx + 1} &bull; {tpl.platform}
                    </div>
                    <div className="text-sm font-bold text-[#142822] leading-snug mb-1">
                      {tpl.name}
                    </div>
                    <div className="text-[11px] text-[#4a5953] mb-2">{tpl.bestFor}</div>
                  </button>

                  <div className="pt-2 border-t border-[#efeae0] flex items-center justify-between gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => void handleOpenTemplate(tpl.id)}
                      className="font-semibold text-[#142822] hover:text-[#0f6b56] cursor-pointer"
                    >
                      Edit Here &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const tex = generateLatexFromDraft(previewDraft, tpl);
                        openInOverleaf(tex, `ATSChecker - ${tpl.name}`);
                      }}
                      className="font-semibold text-[#0f6b56] hover:underline cursor-pointer"
                    >
                      Overleaf ↗
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Resumes Showcase Preview (With Actual Formatted Mini-Sheets & Template Names) */}
      <section className="py-20 bg-white border-b border-[#e6e0d4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c26d1f] mb-2">
                <TrophyIcon className="h-4 w-4" />
                <span>Verified 85%+ Real Reference Resumes</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822]">
                See their actual formatted resume &amp; template used.
              </h2>
              <p className="text-[#4a5953] mt-3">
                Inspect real PII-scrubbed resumes scoring 89%–94%, see the exact template name each
                candidate used, and connect via their public LinkedIn or GitHub profiles.
              </p>
            </div>
            <Link
              to="/showcase"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#142822] text-white text-sm font-medium hover:bg-[#1f3b33] transition self-start md:self-auto"
            >
              <span>Explore All 12+ Resumes</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredResumes.map((item) => {
              const tpl =
                TOP_10_RESUME_TEMPLATES.find((t) => t.id === item.templateId) ||
                TOP_10_RESUME_TEMPLATES[0];
              const parsed = parseResumeTextToDraft(item.redactedResumeText);
              return (
                <Card key={item.id} hover className="bg-[#faf8f5] flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="font-bold text-[#142822] text-base">{item.candidateName}</h3>
                        <p className="text-xs text-[#4a5953] mt-0.5">{item.headline}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-xs font-bold flex-shrink-0">
                        {item.atsScore}% ATS
                      </span>
                    </div>

                    <div className="mb-3">
                      <ResumePaperPreview draft={parsed} template={tpl} compact />
                    </div>

                    <div className="text-[11px] font-medium text-[#142822] mb-2">
                      Template: <span className="text-[#0f6b56] font-semibold">{tpl.name}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#e6e0d4] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      {item.linkedinUrl && (
                        <a
                          href={item.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0f6b56] font-semibold hover:underline"
                        >
                          LinkedIn &rarr;
                        </a>
                      )}
                      {item.githubUrl && (
                        <a
                          href={item.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#4a5953] font-medium hover:underline"
                        >
                          GitHub
                        </a>
                      )}
                      {!item.linkedinUrl && !item.githubUrl && (
                        <span className="text-[#8c8578] font-medium">Role Benchmark</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleOpenTemplate(tpl.id)}
                      className="text-[#142822] font-semibold hover:text-[#0f6b56] cursor-pointer"
                    >
                      Use Template &rarr;
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

export default Features;
