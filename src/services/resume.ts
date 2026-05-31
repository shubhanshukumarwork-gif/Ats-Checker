import { api } from './api';
import { Resume, ResumeAnalysis } from '../types';

export const resumeService = {
  uploadResume: async (file: File): Promise<Resume> => {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  getResumes: async (): Promise<Resume[]> => {
    const response = await api.get('/resumes');
    return response.data;
  },

  getResumeAnalysis: async (resumeId: string): Promise<ResumeAnalysis> => {
    const response = await api.get(`/resumes/${resumeId}/analysis`);
    return response.data;
  },

  deleteResume: async (resumeId: string): Promise<void> => {
    await api.delete(`/resumes/${resumeId}`);
  },
};

// Mock data for development
export const mockResumeAnalysis = (resumeId: string): ResumeAnalysis => ({
  id: 'analysis-1',
  resumeId,
  scores: {
    overall: 78,
    keywordMatch: 72,
    formatting: 85,
    skills: 80,
    experience: 75,
    education: 70,
  },
  keywords: {
    found: ['JavaScript', 'React', 'TypeScript', 'Node.js', 'API', 'Git'],
    missing: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Microservices'],
    matchPercentage: 72,
  },
  suggestions: [
    {
      id: '1',
      type: 'missing_keyword',
      category: 'Technical Skills',
      title: 'Add Cloud Technologies',
      description: 'Include cloud platforms like AWS, Azure, or GCP to match modern job requirements.',
      priority: 'high',
    },
    {
      id: '2',
      type: 'weak_bullet',
      category: 'Experience',
      title: 'Quantify Achievements',
      description: 'Add specific metrics and numbers to your accomplishments (e.g., "Increased performance by 40%")',
      priority: 'high',
    },
    {
      id: '3',
      type: 'improvement',
      category: 'Formatting',
      title: 'Consistent Date Format',
      description: 'Use a consistent date format throughout your resume (MM/YYYY recommended).',
      priority: 'medium',
    },
    {
      id: '4',
      type: 'missing_keyword',
      category: 'Technical Skills',
      title: 'DevOps Skills',
      description: 'Add DevOps tools like Docker, Kubernetes, or Jenkins to strengthen your profile.',
      priority: 'medium',
    },
    {
      id: '5',
      type: 'improvement',
      category: 'Education',
      title: 'Include Certifications',
      description: 'Add relevant certifications to demonstrate continuous learning.',
      priority: 'low',
    },
  ],
  weakBulletPoints: [
    'Worked on various projects using React',
    'Responsible for development tasks',
    'Helped team with code reviews',
  ],
  createdAt: new Date().toISOString(),
});
