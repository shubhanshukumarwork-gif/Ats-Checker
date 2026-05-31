import React from 'react';
import { motion } from 'framer-motion';
import Card from '../common/Card';

interface ScoreCardProps {
  label: string;
  score: number;
  icon?: React.ReactNode;
  delay?: number;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ label, score, icon, delay = 0 }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return 'from-green-600 to-emerald-600';
    if (score >= 60) return 'from-yellow-600 to-orange-600';
    return 'from-red-600 to-rose-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-600">{label}</h3>
          {icon && <div className="text-gray-400">{icon}</div>}
        </div>
        <div className="flex items-end justify-between">
          <div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: delay + 0.2 }}
              className={`text-4xl font-bold ${getScoreColor(score)}`}
            >
              {score}%
            </motion.div>
          </div>
        </div>
        <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className={`h-2 rounded-full bg-gradient-to-r ${getScoreGradient(score)}`}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1, delay: delay + 0.3 }}
          />
        </div>
      </Card>
    </motion.div>
  );
};

export default ScoreCard;
