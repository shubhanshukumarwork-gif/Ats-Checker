import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import ScoreChart from '../components/results/ScoreChart';
import ScoreCard from '../components/results/ScoreCard';
import KeywordAnalysis from '../components/results/KeywordAnalysis';
import Suggestions from '../components/results/Suggestions';
import Button from '../components/common/Button';
import { mockResumeAnalysis } from '../services/resume';
import { ResumeAnalysis } from '../types';
import {
  DocumentTextIcon,
  ChartBarIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';

const ResumeResults: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      // Simulate API call
      setTimeout(() => {
        setAnalysis(mockResumeAnalysis(id));
        setIsLoading(false);
      }, 500);
    }
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!analysis) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Resume analysis not found</p>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Analysis</h1>
            <p className="text-gray-600">
              Analyzed on {new Date(analysis.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex space-x-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
            <Button>Download Report</Button>
          </div>
        </div>

        {/* Overall Score */}
        <div className="mb-8">
          <ScoreChart score={analysis.scores.overall} />
        </div>

        {/* Individual Scores */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Score Breakdown</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ScoreCard
              label="Keyword Match"
              score={analysis.scores.keywordMatch}
              icon={<DocumentTextIcon className="h-5 w-5" />}
              delay={0}
            />
            <ScoreCard
              label="Formatting"
              score={analysis.scores.formatting}
              icon={<ChartBarIcon className="h-5 w-5" />}
              delay={0.1}
            />
            <ScoreCard
              label="Skills"
              score={analysis.scores.skills}
              icon={<CpuChipIcon className="h-5 w-5" />}
              delay={0.2}
            />
            <ScoreCard
              label="Experience"
              score={analysis.scores.experience}
              icon={<BriefcaseIcon className="h-5 w-5" />}
              delay={0.3}
            />
          </div>
          <div className="mt-6">
            <ScoreCard
              label="Education"
              score={analysis.scores.education}
              icon={<AcademicCapIcon className="h-5 w-5" />}
              delay={0.4}
            />
          </div>
        </div>

        {/* Keyword Analysis */}
        <div className="mb-8">
          <KeywordAnalysis keywords={analysis.keywords} />
        </div>

        {/* Suggestions */}
        <Suggestions
          suggestions={analysis.suggestions}
          weakBulletPoints={analysis.weakBulletPoints}
        />
      </motion.div>
    </DashboardLayout>
  );
};

export default ResumeResults;
