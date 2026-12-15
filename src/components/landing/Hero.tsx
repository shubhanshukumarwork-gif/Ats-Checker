import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircleIcon,
  ArrowRightIcon,
  TrophyIcon,
} from '@heroicons/react/24/solid';
import Button from '../common/Button';
import { useAuth } from '../../contexts/AuthContext';

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginDemo } = useAuth();
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleOpenStudio = async () => {
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }
    try {
      setIsDemoLoading(true);
      await loginDemo();
      navigate('/dashboard');
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <section className="pt-28 pb-20 bg-[#faf8f5] border-b border-[#e6e0d4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-xs font-semibold mb-6 border border-[#cde3db]">
              <span>100% Free Resume Studio</span>
              <span aria-hidden="true">&bull;</span>
              <span>No Paywalls, No Watermarks</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#142822] leading-[1.12] tracking-tight">
              Know if your resume will pass—before you hit apply.
            </h1>

            <p className="mt-6 text-lg text-[#4a5953] leading-relaxed max-w-2xl">
              Built for students, freshers, and engineers aiming for top product teams. Parse your
              real PDF or DOCX, calibrate for your exact experience level, auto-fix weak bullets,
              and study verified 85%+ resumes with public LinkedIn &amp; GitHub profiles.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button size="lg" isLoading={isDemoLoading} onClick={handleOpenStudio}>
                <span>Check My Resume Free</span>
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/showcase')}>
                <TrophyIcon className="h-4 w-4 mr-2 text-[#c26d1f]" />
                <span>Browse Top 85%+ Resumes</span>
              </Button>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#e6e0d4]">
              {[
                {
                  title: 'Fresher to FAANG',
                  desc: 'Weighted for 0–1 yr projects or senior system scale.',
                },
                {
                  title: '1-Click Auto-Fix',
                  desc: 'Turns passive lines into XYZ impact & exports PDF/Word.',
                },
                {
                  title: '10 Global Templates',
                  desc: "Jake's Overleaf, Harvard OCS, FAANGPath, Deedy & more.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-[#0f6b56] flex-shrink-0 mt-1" />
                  <div>
                    <div className="text-sm font-semibold text-[#142822]">{item.title}</div>
                    <div className="text-xs text-[#4a5953] mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Tactile Paper Resume & Annotation Preview */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-[#dfd8ca] shadow-[0_18px_45px_rgba(20,40,34,0.08)] p-6 sm:p-7 relative">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#efeae0]">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4a5953]">
                    Live Resume Review
                  </span>
                  <h3 className="text-base font-bold text-[#142822] mt-0.5">
                    Full Stack Developer • Fresher Mode
                  </h3>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-sm font-bold">
                    <span>91 / 100</span>
                  </div>
                  <div className="text-[11px] text-[#0f6b56] font-medium mt-1">Strong Pass</div>
                </div>
              </div>

              {/* Paper Sheet Snippet */}
              <div className="bg-[#faf8f5] rounded-xl p-4 border border-[#e6e0d4] font-editorial text-xs text-[#142822] space-y-3">
                <div className="border-b border-[#d9d2c5] pb-2">
                  <div className="font-bold text-sm">Ananya Deshmukh</div>
                  <div className="text-[11px] text-[#4a5953]">
                    Bengaluru &bull; github.com/ananya &bull; linkedin.com/in/ananya
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#0f6b56] mb-1">
                    Experience Impact
                  </div>
                  <p className="leading-relaxed">
                    &bull; Re-architected order pipeline in Go and Kafka, cutting p99 API latency by{' '}
                    <span className="bg-[#e8f3ef] text-[#0f6b56] px-1 rounded font-sans font-semibold">
                      48% (420ms &rarr; 218ms)
                    </span>{' '}
                    at 14,000 req/min.
                  </p>
                </div>

                <div>
                  <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#c26d1f] mb-1">
                    Auto-Fixed Weak Line
                  </div>
                  <p className="text-[11px] line-through text-[#8c8578]">
                    Worked on backend APIs and database queries.
                  </p>
                  <p className="text-[11px] text-[#142822] mt-0.5">
                    &rarr; Engineered 10+ MySQL REST endpoints, reducing staff lookup time by 45%.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Keywords', val: '88%' },
                  { label: 'Formatting', val: '94%' },
                  { label: 'Impact', val: '90%' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl bg-[#f3efe7] py-2 px-2 border border-[#e6e0d4]"
                  >
                    <div className="text-base font-bold text-[#142822]">{m.val}</div>
                    <div className="text-[11px] text-[#4a5953]">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
