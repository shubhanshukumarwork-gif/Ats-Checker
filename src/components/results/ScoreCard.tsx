import React from 'react';
import Card from '../common/Card';

interface ScoreCardProps {
  label: string;
  score: number;
  icon?: React.ReactNode;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ label, score, icon }) => {
  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-green-600';
    if (value >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreGradient = (value: number) => {
    if (value >= 80) return 'from-green-600 to-emerald-600';
    if (value >= 60) return 'from-yellow-600 to-orange-600';
    return 'from-red-600 to-rose-600';
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-600">{label}</h3>
        {icon && <div className="text-gray-400">{icon}</div>}
      </div>
      <div className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}%</div>
      <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full bg-gradient-to-r ${getScoreGradient(
            score
          )} transition-all duration-500`}
          style={{ width: `${score}%` }}
        />
      </div>
    </Card>
  );
};

export default ScoreCard;
