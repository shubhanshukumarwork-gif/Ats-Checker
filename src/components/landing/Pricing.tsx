import React from 'react';
import { CheckIcon } from '@heroicons/react/24/solid';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import Button from '../common/Button';

const pillars = [
  {
    name: 'ATS Scorer & Calibration',
    badge: 'Always Free',
    price: '$0',
    period: 'forever',
    description: 'Calibrated for Fresher, Mid-Level, Senior & FAANG screening',
    features: [
      'Real PDF & DOCX text extraction',
      'Fresher / Mid / Senior scoring rules',
      'FAANG Google-XYZ readiness checklist',
      'Target Job Description keyword gap matching',
    ],
    cta: 'Check Resume Free',
    popular: false,
  },
  {
    name: 'Builder + Top 10 Templates + Fix Chat',
    badge: '100% Free Access',
    price: '$0',
    period: 'no paywall',
    description: 'Every single tool unlocked for every student & job seeker',
    features: [
      '10 global ATS-tested templates',
      '1-Click Auto-Fix on weak bullets & missing skills',
      'Auto-scrolling AI Resume Fix Assistant chat',
      'Download actual scored/fixed PDF & Word (.doc)',
      'Browse & share 85%+ Top Resumes Showcase',
    ],
    cta: 'Open Resume Studio',
    popular: true,
  },
  {
    name: 'Open GitHub & Gemini Stack',
    badge: 'Optional AI Boost',
    price: '$0',
    period: 'open source',
    description: 'Runs offline in Browser Studio or with your Gemini API key',
    features: [
      'Zero watermarks on PDF or Word exports',
      'PII-scrubbed public showcase sharing',
      'Import & score public GitHub profile READMEs',
      'Express + TypeScript backend included',
    ],
    cta: 'Start Free',
    popular: false,
  },
];

const Pricing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="py-20 bg-[#faf8f5] border-b border-[#e6e0d4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
            Zero Paywalls
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mt-2">
            Built to be genuinely free for candidates.
          </h2>
          <p className="text-[#4a5953] mt-3">
            No locked scores, no credit card traps, and no watermarks on your downloaded resume.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((plan) => (
            <div key={plan.name} className="relative">
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <span className="bg-[#0f6b56] text-white px-4 py-1 rounded-full text-xs font-semibold shadow-xs whitespace-nowrap">
                    {plan.badge}
                  </span>
                </div>
              )}

              <Card
                padding="lg"
                className={
                  plan.popular ? 'border-2 border-[#0f6b56] h-full' : 'h-full'
                }
              >
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-[#142822] mb-1.5">{plan.name}</h3>
                  <p className="text-sm text-[#4a5953] mb-4">{plan.description}</p>
                  <div className="flex items-baseline">
                    <span className="font-editorial text-4xl font-bold text-[#142822]">
                      {plan.price}
                    </span>
                    <span className="text-sm text-[#4a5953] ml-2">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <CheckIcon className="h-4 w-4 text-[#0f6b56] mt-1 flex-shrink-0" />
                      <span className="text-[#142822]">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.popular ? 'primary' : 'outline'}
                  fullWidth
                  onClick={() => navigate('/signup')}
                >
                  {plan.cta}
                </Button>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
