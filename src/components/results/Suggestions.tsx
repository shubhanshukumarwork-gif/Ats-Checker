import React from 'react';
import {
  ExclamationTriangleIcon,
  LightBulbIcon,
  InformationCircleIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import Button from '../common/Button';
import type { Suggestion } from '../../types';

interface SuggestionsProps {
  suggestions: Suggestion[];
  weakBulletPoints?: string[];
  onFixInBuilder?: () => void;
}

const Suggestions: React.FC<SuggestionsProps> = ({
  suggestions,
  weakBulletPoints = [],
  onFixInBuilder,
}) => {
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
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Prioritized Suggestions</h3>
          {onFixInBuilder && (
            <Button size="sm" onClick={onFixInBuilder}>
              <WrenchScrewdriverIcon className="h-4 w-4 mr-1.5" />
              Auto-Fix All &amp; Edit
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex items-start space-x-3">
                <div className="mt-1 flex-shrink-0">{getPriorityIcon(suggestion.priority)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getPriorityBadge(
                        suggestion.priority
                      )}`}
                    >
                      {suggestion.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>
                      Category: <span className="font-medium">{suggestion.category}</span>
                    </span>
                    {onFixInBuilder && suggestion.priority !== 'low' && (
                      <button
                        type="button"
                        onClick={onFixInBuilder}
                        className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                      >
                        Fix in Builder &rarr;
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {weakBulletPoints.length > 0 && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              Weak Bullet Points to Improve
            </h3>
            {onFixInBuilder && (
              <Button size="sm" variant="outline" onClick={onFixInBuilder}>
                Rewrite Bullets in Builder
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {weakBulletPoints.map((bullet, index) => (
              <div
                key={`${index}-${bullet.slice(0, 20)}`}
                className="p-4 bg-orange-50 border border-orange-200 rounded-lg"
              >
                <div className="flex items-start space-x-3">
                  <ExclamationTriangleIcon className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-800 mb-2">{bullet}</p>
                    <p className="text-xs text-gray-600">
                      <strong>Tip:</strong> Rewrite starting with a strong action verb and include
                      measurable outcomes (metrics, latency, users, or scope).
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default Suggestions;
