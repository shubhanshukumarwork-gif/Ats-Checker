import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  EyeIcon,
  TrashIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import Button from '../common/Button';
import { Resume } from '../../types';

interface ResumeHistoryProps {
  resumes: Resume[];
  onDelete?: (id: string) => void;
}

const ResumeHistory: React.FC<ResumeHistoryProps> = ({ resumes, onDelete }) => {
  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Resume History</h3>
      
      {resumes.length === 0 ? (
        <div className="text-center py-12">
          <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No resumes uploaded yet</p>
          <Button onClick={() => navigate('/dashboard')}>Upload Your First Resume</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume, index) => (
            <motion.div
              key={resume.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition"
            >
              <div className="flex items-start space-x-4 flex-1">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DocumentTextIcon className="h-6 w-6 text-blue-600" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">{resume.fileName}</h4>
                  <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                    <div className="flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" />
                      {new Date(resume.uploadDate).toLocaleDateString()}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                        resume.status
                      )}`}
                    >
                      {resume.status}
                    </span>
                  </div>
                </div>

                {resume.status === 'completed' && (
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getScoreColor(resume.atsScore)}`}>
                      {resume.atsScore}%
                    </div>
                    <div className="text-xs text-gray-500">ATS Score</div>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2 ml-4">
                {resume.status === 'completed' && (
                  <button
                    onClick={() => navigate(`/results/${resume.id}`)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="View Results"
                  >
                    <EyeIcon className="h-5 w-5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => onDelete(resume.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Delete"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default ResumeHistory;
