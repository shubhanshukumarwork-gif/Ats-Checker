import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import Card from '../common/Card';

interface ScoreChartProps {
  score: number;
}

const ScoreChart: React.FC<ScoreChartProps> = ({ score }) => {
  const data = [
    {
      name: 'Score',
      value: score,
      fill: score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444',
    },
  ];

  const getScoreLabel = (value: number) => {
    if (value >= 80) return 'Excellent';
    if (value >= 60) return 'Good';
    if (value >= 40) return 'Fair';
    return 'Needs Work';
  };

  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-green-600';
    if (value >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Overall ATS Score</h3>

        <div className="relative h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="70%"
              outerRadius="100%"
              data={data}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar
                background
                dataKey="value"
                cornerRadius={10}
                fill={data[0].fill}
                isAnimationActive={false}
              />
            </RadialBarChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className={`text-6xl font-bold ${getScoreColor(score)}`}>{score}</div>
            <div className="text-gray-500 text-sm mt-1">out of 100</div>
            <div
              className={`mt-2 px-4 py-1 rounded-full text-sm font-semibold ${
                score >= 80
                  ? 'bg-green-100 text-green-800'
                  : score >= 60
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {getScoreLabel(score)}
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-gray-600">
          {score >= 80
            ? 'Your resume is well-optimized for ATS systems!'
            : score >= 60
            ? "Your resume is solid, and there's clear room to boost keyword match and impact."
            : 'Your resume needs targeted optimization to pass ATS filters reliably.'}
        </p>
      </div>
    </Card>
  );
};

export default ScoreChart;
