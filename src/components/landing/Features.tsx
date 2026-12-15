import React from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentMagnifyingGlassIcon,
  Squares2X2Icon,
  WrenchScrewdriverIcon,
  TrophyIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import { CURATED_SHOWCASE_RESUMES } from '../../data/showcaseResumes';
import { TOP_10_RESUME_TEMPLATES } from '../../data/resumeTemplates';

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
    title: 'Fix Mistakes in 1 Click',
    description:
      'See passive phrasing, missing metrics, and missing keywords. Use the built-in AI Fix Assistant or 1-Click Auto-Fix to rewrite bullets immediately.',
  },
  {
    icon: Squares2X2Icon,
    step: '03',
    title: 'Rebuild & Download Clean PDF',
    description:
      'Switch between 10 single-column global templates and export your scored or fixed resume as a crisp PDF or Word (.doc) file.',
  },
];

const Features: React.FC = () => {
  const featuredResumes = CURATED_SHOWCASE_RESUMES.slice(0, 3);

  return (
    <>
      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white border-b border-[#e6e0d4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
              Practical Workflow
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mt-2">
              Three steps from draft to shortlist-ready.
            </h2>
            <p className="text-[#4a5953] mt-3 text-base sm:text-lg">
              No vague percentages or locked paywalls—just transparent checks and tools that fix
              the exact gaps holding your resume back.
            </p>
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

      {/* Top Resumes Showcase Preview */}
      <section className="py-20 bg-[#faf8f5] border-b border-[#e6e0d4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c26d1f] mb-2">
                <TrophyIcon className="h-4 w-4" />
                <span>Verified 85%+ Showcase</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822]">
                Learn from high-scoring real resumes.
              </h2>
              <p className="text-[#4a5953] mt-3">
                Explore PII-scrubbed, open-source &amp; opt-in resumes scoring 89%–94%, see why
                they pass ATS filters, and connect via their public LinkedIn or GitHub profiles.
              </p>
            </div>
            <Link
              to="/showcase"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#142822] text-white text-sm font-medium hover:bg-[#1f3b33] transition self-start md:self-auto"
            >
              <span>Explore All Top Resumes</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredResumes.map((item) => (
              <Card key={item.id} hover className="flex flex-col justify-between">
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

                  <div className="text-[11px] font-medium text-[#4a5953] mb-3">
                    {item.sourceLabel} &bull;{' '}
                    <span className="capitalize">{item.experienceLevel}</span>
                    {item.companyTier === 'faang' ? ' • FAANG Target' : ''}
                  </div>

                  <ul className="space-y-1.5 text-xs text-[#142822] mb-4">
                    {item.whyItScoredHigh.slice(0, 2).map((reason) => (
                      <li key={reason} className="leading-relaxed">
                        &bull; {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#efeae0] flex items-center justify-between text-xs">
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
                  </div>
                  <Link
                    to="/showcase"
                    className="text-[#142822] font-semibold hover:text-[#0f6b56]"
                  >
                    Inspect &rarr;
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Top 10 Global Templates Strip */}
      <section id="templates-overview" className="py-20 bg-white border-b border-[#e6e0d4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
              Top 10 Global Templates
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mt-2">
              Single-column layouts ATS parsers actually read.
            </h2>
            <p className="text-[#4a5953] mt-3">
              Skip fragile multi-column graphics. Start fresh or auto-load your parsed resume into
              any of 10 university and tech-standard templates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {TOP_10_RESUME_TEMPLATES.map((tpl, idx) => (
              <div
                key={tpl.id}
                className="p-4 rounded-xl bg-[#faf8f5] border border-[#e6e0d4] hover:border-[#0f6b56] transition"
              >
                <div className="text-[11px] font-bold text-[#8c8578] mb-1">
                  #{idx + 1} &bull; {tpl.platform}
                </div>
                <div className="text-sm font-bold text-[#142822] leading-snug mb-1">
                  {tpl.name}
                </div>
                <div className="text-xs text-[#4a5953]">{tpl.bestFor}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Features;
