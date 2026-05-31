import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import Card from '../common/Card';
import { KeywordAnalysis as KeywordAnalysisType } from '../../types';

interface KeywordAnalysisProps {
  keywords: KeywordAnalysisType;
}

const KeywordAnalysis: React.FC<KeywordAnalysisProps> = ({ keywords }) => {
  return (
    <Card>
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Keyword Analysis</h3>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Match Rate</span>
          <span className="text-sm font-semibold text-gray-900">
            {keywords.matchPercentage}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <motion.div
            className="h-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
            initial={{ width: 0 }}
            animate={{ width: `${keywords.matchPercentage}%` }}
            transition={{ duration: 1, delay: 0.3 }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Found Keywords */}
        <div>
          <div className="flex items-center mb-3">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
            <h4 className="font-medium text-gray-900">
              Found Keywords ({keywords.found.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.found.map((keyword, index) => (
              <motion.span
                key={keyword}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium"
              >
                {keyword}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Missing Keywords */}
        <div>
          <div className="flex items-center mb-3">
            <XCircleIcon className="h-5 w-5 text-red-500 mr-2" />
            <h4 className="font-medium text-gray-900">
              Missing Keywords ({keywords.missing.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.missing.map((keyword, index) => (
              <motion.span
                key={keyword}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm font-medium"
              >
                {keyword}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Add the missing keywords to your resume where relevant
          to improve your ATS score and increase your chances of getting noticed.
        </p>
      </div>
    </Card>
  );
};

export default KeywordAnalysis;
