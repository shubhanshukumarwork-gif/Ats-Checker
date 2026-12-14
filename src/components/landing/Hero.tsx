import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import Button from '../common/Button';
import { useAuth } from '../../contexts/AuthContext';

const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 80; // ~502.65
const PREVIEW_SCORE = 78;
const PREVIEW_OFFSET = CIRCLE_CIRCUMFERENCE * (1 - PREVIEW_SCORE / 100);

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginDemo } = useAuth();
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleTryDemo = async () => {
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
    <section className="pt-24 pb-16 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column */}
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
              Beat the ATS.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                Land Your Dream Job.
              </span>
            </h1>

            <p className="mt-6 text-xl text-gray-600">
              Parse PDF and DOCX resumes against real job descriptions, uncover missing keywords,
              and fix weak bullets in seconds.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signup')}>
                Analyze My Resume
              </Button>
              <Button
                size="lg"
                variant="outline"
                isLoading={isDemoLoading}
                onClick={handleTryDemo}
              >
                Try Live Demo
              </Button>
            </div>

            <div className="mt-8 space-y-3">
              {[
                'Real PDF & DOCX text extraction with instant scoring',
                'Target job description keyword gap matching',
                'Actionable bullet & formatting fixes in under 5s',
              ].map((text) => (
                <div key={text} className="flex items-center space-x-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Score Demo */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">ATS Score Preview</h3>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  Optimized
                </span>
              </div>

              <div className="relative h-48 flex items-center justify-center mb-6">
                <svg className="transform -rotate-90 w-48 h-48" aria-hidden="true">
                  <circle
                    cx="96"
                    cy="96"
                    r="80"
                    stroke="#e5e7eb"
                    strokeWidth="16"
                    fill="transparent"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="80"
                    stroke="url(#hero-gradient)"
                    strokeWidth="16"
                    fill="transparent"
                    strokeLinecap="round"
                    strokeDasharray={CIRCLE_CIRCUMFERENCE}
                    strokeDashoffset={PREVIEW_OFFSET}
                    className="transition-[stroke-dashoffset] duration-700 ease-out"
                  />
                  <defs>
                    <linearGradient id="hero-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-5xl font-bold text-gray-900">{PREVIEW_SCORE}</span>
                  <span className="text-gray-500 text-sm">ATS Score</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Keywords', score: 72 },
                  { label: 'Format', score: 85 },
                  { label: 'Skills', score: 80 },
                  { label: 'Experience', score: 75 },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">{item.label}</span>
                      <span className="text-sm font-semibold text-gray-900">{item.score}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -top-4 -right-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-full shadow-lg">
              <span className="font-semibold">AI-Powered</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
