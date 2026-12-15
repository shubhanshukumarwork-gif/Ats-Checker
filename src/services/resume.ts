import { api, extractApiError, isBackendUnavailableError } from './api';
import { localFallbackService } from './localFallback';
import type {
  CompanyTier,
  ExperienceLevel,
  Resume,
  ResumeAnalysis,
} from '../types';

export interface UploadAnalysisOptions {
  jobDescription?: string;
  targetRole?: string;
  experienceLevel?: ExperienceLevel;
  companyTier?: CompanyTier;
}

export const resumeService = {
  uploadResume: async (
    file: File,
    options?: UploadAnalysisOptions
  ): Promise<{ resume: Resume; analysis: ResumeAnalysis }> => {
    const formData = new FormData();
    formData.append('resume', file);
    if (options?.jobDescription) formData.append('jobDescription', options.jobDescription);
    if (options?.targetRole) formData.append('targetRole', options.targetRole);
    if (options?.experienceLevel) formData.append('experienceLevel', options.experienceLevel);
    if (options?.companyTier) formData.append('companyTier', options.companyTier);

    try {
      const response = await api.post<{ resume: Resume; analysis: ResumeAnalysis }>(
        '/resumes/upload',
        formData
      );
      localFallbackService.cacheRemoteResult(response.data.resume, response.data.analysis);
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.uploadResume(file, options);
      }
      throw new Error(extractApiError(err, 'Failed to upload and analyze resume.'));
    }
  },

  analyzeText: async (
    resumeText: string,
    fileName = 'Pasted_Resume.txt',
    options?: UploadAnalysisOptions
  ): Promise<{ resume: Resume; analysis: ResumeAnalysis }> => {
    try {
      const response = await api.post<{ resume: Resume; analysis: ResumeAnalysis }>(
        '/resumes/analyze-text',
        {
          resumeText,
          fileName,
          jobDescription: options?.jobDescription,
          targetRole: options?.targetRole,
          experienceLevel: options?.experienceLevel,
          companyTier: options?.companyTier,
        }
      );
      localFallbackService.cacheRemoteResult(response.data.resume, response.data.analysis);
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.analyzeText(resumeText, fileName, options);
      }
      throw new Error(extractApiError(err, 'Failed to analyze resume text.'));
    }
  },

  getResumes: async (): Promise<Resume[]> => {
    try {
      const response = await api.get<Resume[]>('/resumes');
      return localFallbackService.mergeRemoteResumes(response.data);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.getResumes();
      }
      throw new Error(extractApiError(err, 'Failed to load resume history.'));
    }
  },

  getResumeAnalysis: async (resumeId: string): Promise<ResumeAnalysis> => {
    try {
      const response = await api.get<ResumeAnalysis>(`/resumes/${resumeId}/analysis`);
      localFallbackService.cacheRemoteAnalysis(response.data);
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.getAnalysis(resumeId);
      }
      const cached = localFallbackService.getCachedAnalysisOrNull(resumeId);
      if (cached) return cached;
      throw new Error(extractApiError(err, 'Resume analysis not found.'));
    }
  },

  deleteResume: async (resumeId: string): Promise<void> => {
    try {
      await api.delete(`/resumes/${resumeId}`);
      localFallbackService.deleteResume(resumeId);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        localFallbackService.deleteResume(resumeId);
        return;
      }
      throw new Error(extractApiError(err, 'Failed to delete resume.'));
    }
  },

  chatWithAssistant: async (params: {
    resumeId?: string;
    question: string;
    analysis?: ResumeAnalysis | null;
  }): Promise<{ reply: string; source: 'gemini' | 'assistant' }> => {
    try {
      const response = await api.post<{ reply: string; source: 'gemini' | 'assistant' }>(
        '/resumes/chat',
        {
          resumeId: params.resumeId,
          question: params.question,
        }
      );
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err) || params.analysis) {
        return localFallbackService.chat(params.question, params.analysis);
      }
      throw new Error(extractApiError(err, 'Unable to reach resume assistant.'));
    }
  },
};
