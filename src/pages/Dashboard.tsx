import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileUploader from '../components/common/FileUploader';
import ResumeHistory from '../components/dashboard/ResumeHistory';
import Card from '../components/common/Card';
import { Resume } from '../types';
import {
  DocumentTextIcon,
  ChartBarIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

// Mock data
const mockResumes: Resume[] = [
  {
    id: '1',
    fileName: 'John_Doe_Resume_2024.pdf',
    uploadDate: '2024-01-15T10:30:00Z',
    atsScore: 78,
    status: 'completed',
  },
  {
    id: '2',
    fileName: 'Software_Engineer_Resume.pdf',
    uploadDate: '2024-01-10T14:20:00Z',
    atsScore: 65,
    status: 'completed',
  },
  {
    id: '3',
    fileName: 'Frontend_Developer_CV.pdf',
    uploadDate: '2024-01-05T09:15:00Z',
    atsScore: 82,
    status: 'completed',
  },
];

const Dashboard: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>(mockResumes);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const handleFileSelect = async (file: File) => {
    setIsUploading(true);
    
    // Simulate upload and processing
    setTimeout(() => {
      const newResume: Resume = {
        id: Date.now().toString(),
        fileName: file.name,
        uploadDate: new Date().toISOString(),
        atsScore: Math.floor(Math.random() * 40) + 60, // Random score 60-100
        status: 'completed',
      };
      
      setResumes([newResume, ...resumes]);
      setIsUploading(false);
      
      // Navigate to results
      setTimeout(() => {
        navigate(`/results/${newResume.id}`);
      }, 500);
    }, 2000);
  };

  const handleDeleteResume = (id: string) => {
    setResumes(resumes.filter(r => r.id !== id));
  };

  const stats = [
    {
      label: 'Total Resumes',
      value: resumes.length,
      icon: DocumentTextIcon,
      color: 'from-blue-600 to-indigo-600',
    },
    {
      label: 'Average Score',
      value: `${Math.round(resumes.reduce((acc, r) => acc + r.atsScore, 0) / resumes.length)}%`,
      icon: ChartBarIcon,
      color: 'from-green-600 to-emerald-600',
    },
    {
      label: 'Last Upload',
      value: resumes.length > 0 ? new Date(resumes[0].uploadDate).toLocaleDateString() : 'N/A',
      icon: ClockIcon,
      color: 'from-purple-600 to-pink-600',
    },
  ];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-8"
        >
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Upload New Resume
            </h2>
            <FileUploader onFileSelect={handleFileSelect} isUploading={isUploading} />
          </Card>
        </motion.div>

        {/* Resume History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <ResumeHistory resumes={resumes} onDelete={handleDeleteResume} />
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
};

export default Dashboard;
