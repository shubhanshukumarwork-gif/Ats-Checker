import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircleIcon,
  ArrowRightIcon,
  TrophyIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';
import Button from '../common/Button';
import { useAuth } from '../../contexts/AuthContext';

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginDemo } = useAuth();
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [showAfterFix, setShowAfterFix] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setShowAfterFix((prev) => !prev);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const handleOpenStudio = async () => {
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }
    try {
      setIsDemoLoading(true);
      await loginDemo();
      navigate('/dashboard');
    } catch {
      navigate('/login');
    } finally {
      setIsDemoLoading(false);
    }
  };

  const displayScore = showAfterFix ? 91 : 64;

  return (
    <section className="pt-28 pb-20 bg-[#faf8f5] border-b border-[#e6e0d4] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 animate-fade-slide-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e8f3ef] text-[#0f6b56] text-xs font-semibold mb-6 border border-[#cde3db]">
              <span className="w-2 h-2 rounded-full bg-[#0f6b56] animate-pulse" />
              <span>100% Free Resume Studio</span>
              <span aria-hidden="true">&bull;</span>
              <span>Live AI Coach + Overleaf</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#142822] leading-[1.12] tracking-tight">
              Know if your resume will pass—before you hit apply.
            </h1>

            <p className="mt-6 text-lg text-[#4a5953] leading-relaxed max-w-2xl">
              Built for students, freshers, and engineers aiming for top product teams. Parse your
              real PDF or DOCX, pick any of our 10 global templates, watch our live AI coach fix
              every mistake step by step, or launch straight into Overleaf.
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
                  title: 'Live AI Step Coach',
                  desc: 'Catches weak lines & missing skills as you type.',
                },
                {
                  title: '10 Global Templates',
                  desc: 'Click any template to edit live or open in Overleaf.',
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

          {/* Right Column: Interactive Animated Before -> After Paper Review */}
          <div className="lg:col-span-5 relative">
            {/* Floating Studio Badge */}
            <div className="hidden sm:flex items-center gap-1.5 absolute -top-4 -right-2 z-10 bg-white border border-[#cde3db] shadow-md px-3.5 py-2 rounded-full text-xs font-semibold text-[#0f6b56] animate-float-gentle">
              <SparklesIcon className="h-4 w-4 text-[#c26d1f]" />
              <span>{showAfterFix ? 'Auto-Fixed to 91%' : 'Before Fix: 64%'}</span>
            </div>

            <div className="bg-white rounded-2xl border border-[#dfd8ca] shadow-[0_18px_45px_rgba(20,40,34,0.08)] p-6 sm:p-7 relative">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#efeae0]">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4a5953]">
                    Interactive Live Demo
                  </span>
                  <h3 className="text-base font-bold text-[#142822] mt-0.5">
                    Full Stack Developer • Fresher
                  </h3>
                </div>
                <div className="text-right">
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold transition-colors duration-500 ${
                      showAfterFix
                        ? 'bg-[#e8f3ef] text-[#0f6b56]'
                        : 'bg-amber-50 text-[#c26d1f]'
                    }`}
                  >
                    <span>{displayScore} / 100</span>
                  </div>
                  <div className="text-[11px] font-medium mt-1 text-[#4a5953]">
                    {showAfterFix ? 'Strong Pass' : 'Borderline'}
                  </div>
                </div>
              </div>

              {/* Toggle Before / After manually too */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-medium text-[#4a5953]">
                  Watch how 1-click fixes change your score:
                </span>
                <div className="inline-flex bg-[#f3efe7] p-0.5 rounded-lg border border-[#e6e0d4] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowAfterFix(false)}
                    className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                      !showAfterFix ? 'bg-white text-[#142822] shadow-xs' : 'text-[#4a5953]'
                    }`}
                  >
                    Before
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAfterFix(true)}
                    className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                      showAfterFix ? 'bg-[#0f6b56] text-white' : 'text-[#4a5953]'
                    }`}
                  >
                    After Fix
                  </button>
                </div>
              </div>

              {/* Paper Sheet Snippet */}
              <div className="bg-[#faf8f5] rounded-xl p-4 border border-[#e6e0d4] font-editorial text-xs text-[#142822] space-y-3 transition-all duration-300">
                <div className="border-b border-[#d9d2c5] pb-2">
                  <div className="font-bold text-sm">Ananya Deshmukh</div>
                  <div className="text-[11px] text-[#4a5953]">
                    Bengaluru &bull; github.com/ananya &bull; linkedin.com/in/ananya
                  </div>
                </div>

                {showAfterFix ? (
                  <div className="space-y-2">
                    <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#0f6b56]">
                      Experience Impact (XYZ Verified)
                    </div>
                    <p className="leading-relaxed">
                      &bull; Re-architected order pipeline in Go and Kafka, cutting p99 API latency
                      by{' '}
                      <span className="bg-[#e8f3ef] text-[#0f6b56] px-1 rounded font-sans font-semibold">
                        48% (420ms &rarr; 218ms)
                      </span>{' '}
                      at 14,000 req/min.
                    </p>
                    <p className="leading-relaxed">
                      &bull; Automated Docker &amp; CI/CD Jest pipelines, shrinking rollbacks from 6%
                      to 0.4%.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#c26d1f]">
                      Mistake Flagged by Live AI Coach
                    </div>
                    <p className="text-[11px] text-[#c26d1f] bg-amber-50/70 p-2 rounded border border-amber-200">
                      &bull; Worked on backend APIs and helped team with database optimization.
                    </p>
                    <p className="text-[11px] text-[#4a5953] font-sans">
                      Missing: measurable latency/user metrics, action verbs, and Docker/CI/CD
                      keywords.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Keywords', val: showAfterFix ? '88%' : '54%' },
                  { label: 'Formatting', val: showAfterFix ? '94%' : '76%' },
                  { label: 'Impact', val: showAfterFix ? '90%' : '58%' },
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
