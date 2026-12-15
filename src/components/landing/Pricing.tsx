import React from 'react';
import { CheckIcon } from '@heroicons/react/24/solid';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import Button from '../common/Button';

const freePillars = [
  {
    name: 'ATS Analyzer',
    badge: 'Always Free',
    price: '$0',
    period: 'forever',
    description: 'Calibrated for Fresher, Mid-Level, Senior & FAANG screening',
    features: [
      'Real PDF & DOCX parsing',
      'Fresher / Mid / Senior scoring calibration',
      'FAANG Google-XYZ readiness checklist',
      'Job description keyword gap matching',
    ],
    cta: 'Check Resume Free',
    route: '/signup',
    popular: false,
  },
  {
    name: 'Top 10 Templates + AI Fix Coach',
    badge: '100% Free Access',
    price: '$0',
    period: 'no paywall',
    description: 'Everything unlocked for every student & job seeker',
    features: [
      '10 global ATS-tested templates (Jake, Harvard, FAANGPath, Deedy & more)',
      'Free AI Resume Fix Assistant chat box',
      'Instant weak-bullet XYZ rewrites',
      'Live ATS score preview while editing',
      'Unlimited exports & clean PDF printing',
      'Full score history & analytics',
    ],
    cta: 'Open Builder & Coach',
    route: '/signup',
    popular: true,
  },
  {
    name: 'Self-Host / Gemini AI Mode',
    badge: 'Open Stack',
    price: '$0',
    period: 'BYO key',
    description: 'Optional Gemini API boost with your own API key',
    features: [
      'Express + Node.js API included',
      'Gemini 4 Hydrogen semantic analysis',
      'Cookie auth, CSRF & rate limiting',
      'Deployable to Vercel in 1 click',
    ],
    cta: 'Get Started Free',
    route: '/signup',
    popular: false,
  },
];

const Pricing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            100% Free for Job Seekers
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Every template, ATS check, FAANG calibration, and AI fix chat is completely free—no
            credit card or subscriptions required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {freePillars.map((plan) => (
            <div key={plan.name} className="relative">
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-sm">
                    {plan.badge}
                  </span>
                </div>
              )}

              <Card
                padding="lg"
                className={plan.popular ? 'border-2 border-blue-600 h-full' : 'h-full'}
              >
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600 ml-2">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.popular ? 'primary' : 'outline'}
                  fullWidth
                  onClick={() => navigate(plan.route)}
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
