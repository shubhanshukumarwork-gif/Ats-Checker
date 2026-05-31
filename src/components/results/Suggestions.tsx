import React from 'react';
import { motion } from 'framer-motion';
import {
  ExclamationTriangleIcon,
  LightBulbIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import { Suggestion } from '../../types';

interface SuggestionsProps {
  suggestions: Suggestion[];
  weakBulletPoints?: string[];
}

const Suggestions: React.FC<SuggestionsProps> = ({ suggestions, weakBulletPoints = [] }) => {
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <LightBulbIcon className="h-5 w-5 text-yellow-500" />;
      case 'low':
        return <InformationCircleIcon className="h-5 w-5 text-blue-500" />;
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Suggestions */}
      <Card>
        <h3 className="text-xl font-semibold text-gray-900 mb-6">
          AI-Powered Suggestions
        </h3>
        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex items-start space-x-3">
                <div className="mt-1">{getPriorityIcon(suggestion.priority)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(
                        suggestion.priority
                      )}`}
                    >
                      {suggestion.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                  <div className="text-xs text-gray-500">
                    Category: <span className="font-medium">{suggestion.category}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Weak Bullet Points */}
      {weakBulletPoints.length > 0 && (
        <Card>
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            Weak Bullet Points to Improve
          </h3>
          <div className="space-y-3">
            {weakBulletPoints.map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="p-4 bg-orange-50 border border-orange-200 rounded-lg"
              >
                <div className="flex items-start space-x-3">
                  <ExclamationTriangleIcon className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700 mb-2">{bullet}</p>
                    <p className="text-xs text-gray-600">
                      💡 <strong>Tip:</strong> Make this more specific with metrics,
                      achievements, or quantifiable results.
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default Suggestions;
