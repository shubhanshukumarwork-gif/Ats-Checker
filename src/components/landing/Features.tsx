import React from 'react';
import {
  DocumentMagnifyingGlassIcon,
  ChartBarIcon,
  LightBulbIcon,
  SparklesIcon,
  ShieldCheckIcon,
  BoltIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';

const features = [
  {
    icon: DocumentMagnifyingGlassIcon,
    title: 'ATS Compatibility Check',
    description:
      'Ensure your resume passes through Applicant Tracking Systems with real PDF and DOCX parsing.',
  },
  {
    icon: ChartBarIcon,
    title: 'Comprehensive Scoring',
    description:
      'Get detailed scores across keywords, formatting, skills, experience, and education sections.',
  },
  {
    icon: LightBulbIcon,
    title: 'Smart Suggestions',
    description:
      'Receive prioritized recommendations and weak-bullet detection grounded in your actual resume.',
  },
  {
    icon: SparklesIcon,
    title: 'Job Description Matching',
    description:
      'Paste a target job description to pinpoint exact missing keywords and skill gaps.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Format & Section Analysis',
    description:
      'Verify contact details, standard section headings, and scannable resume length.',
  },
  {
    icon: BoltIcon,
    title: 'Instant Exportable Reports',
    description:
      'Get your ATS breakdown in seconds and download or print your optimization report.',
  },
];

const Features: React.FC = () => {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Powerful Features</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to optimize your resume and beat the ATS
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
