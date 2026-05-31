import React from 'react';
import { motion } from 'framer-motion';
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
    description: 'Ensure your resume passes through Applicant Tracking Systems with advanced parsing analysis.',
  },
  {
    icon: ChartBarIcon,
    title: 'Comprehensive Scoring',
    description: 'Get detailed scores on keywords, formatting, skills, experience, and education sections.',
  },
  {
    icon: LightBulbIcon,
    title: 'Smart Suggestions',
    description: 'Receive AI-powered recommendations to improve your resume and increase your chances.',
  },
  {
    icon: SparklesIcon,
    title: 'Keyword Optimization',
    description: 'Identify missing keywords and optimize your resume for specific job descriptions.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Format Analysis',
    description: 'Detect formatting issues that could cause ATS systems to reject your resume.',
  },
  {
    icon: BoltIcon,
    title: 'Instant Results',
    description: 'Get your ATS score and actionable feedback within seconds of uploading.',
  },
];

const Features: React.FC = () => {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to optimize your resume and beat the ATS
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card hover>
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
