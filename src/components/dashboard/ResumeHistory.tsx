import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  EyeIcon,
  TrashIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import Button from '../common/Button';
import type { Resume } from '../../types';

interface ResumeHistoryProps {
  resumes: Resume[];
  onDelete?: (id: string) => Promise<void> | void;
  title?: string;
}

const ResumeHistory: React.FC<ResumeHistoryProps> = ({
  resumes,
  onDelete,
  title = 'Resume History',
}) => {
  const navigate = useNavigate();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const handleConfirmDelete = async (id: string) => {
    if (!onDelete) return;
    try {
      setDeletingId(id);
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
        <span className="text-sm text-gray-500">{resumes.length} total</span>
      </div>

      {resumes.length === 0 ? (
        <div className="text-center py-12">
          <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">
            No resumes analyzed yet. Upload a PDF/DOCX or paste resume text above.
          </p>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            Analyze Your First Resume
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition"
            >
              <div className="flex items-start space-x-4 flex-1 min-w-0">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DocumentTextIcon className="h-6 w-6 text-blue-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">{resume.fileName}</h4>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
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
                    {resume.targetRole && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                        {resume.targetRole}
                      </span>
                    )}
                  </div>
                </div>

                {resume.status === 'completed' && (
                  <div className="text-right flex-shrink-0">
                    <div className={`text-2xl font-bold ${getScoreColor(resume.atsScore)}`}>
                      {resume.atsScore}%
                    </div>
                    <div className="text-xs text-gray-500">ATS Score</div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2">
                {resume.status === 'completed' && (
                  <button
                    type="button"
                    onClick={() => navigate(`/results/${resume.id}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                    title="View Results"
                  >
                    <EyeIcon className="h-4 w-4" />
                    <span>View</span>
                  </button>
                )}

                {onDelete &&
                  (confirmDeleteId === resume.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === resume.id}
                        onClick={() => handleConfirmDelete(resume.id)}
                        className="px-2.5 py-1.5 text-xs font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === resume.id ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200 rounded-md transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(resume.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Delete"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default ResumeHistory;
