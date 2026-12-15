import React from 'react';
import {
  DocumentMagnifyingGlassIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon,
  Squares2X2Icon,
  BoltIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';

const features = [
  {
    icon: DocumentMagnifyingGlassIcon,
    title: 'Fresher to FAANG Calibration',
    description:
      'Choose Fresher, Mid-Level, or Senior plus Standard or FAANG tier to get an accurate pass-readiness verdict.',
  },
  {
    icon: Squares2X2Icon,
    title: 'Top 10 Global Resume Templates',
    description:
      "Rebuild from scratch with Jake's Overleaf, Harvard OCS, FAANGPath, Stanford, Deedy, and 5 more ATS-safe layouts.",
  },
  {
    icon: ChatBubbleLeftRightIcon,
    title: 'Free AI Fix Chat Assistant',
    description:
      'Instantly rewrite weak bullets using Google XYZ impact framing and fix missing keywords—100% free.',
  },
  {
    icon: SparklesIcon,
    title: 'Job Description Matching',
    description:
      'Paste any job description to pinpoint exact matched vs. missing keywords and skills.',
  },
  {
    icon: ChartBarIcon,
    title: '5-Pillar Score & Trends',
    description:
      'Track keyword match, formatting, skills, experience, and education across every revision.',
  },
  {
    icon: BoltIcon,
    title: 'Instant PDF & Report Export',
    description:
      'Export clean ATS-ready PDFs from the builder or download itemized optimization reports in seconds.',
  },
];

const Features: React.FC = () => {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Powerful Features</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to check, fix, and rebuild your resume—completely free
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} hover>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
