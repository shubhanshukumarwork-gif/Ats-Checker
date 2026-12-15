import { api, extractApiError, isBackendUnavailableError } from './api';
import { localFallbackService } from './localFallback';
import type { ResumeAnalysis, ShowcaseResume } from '../types';

export const showcaseService = {
  getShowcaseResumes: async (): Promise<ShowcaseResume[]> => {
    try {
      const response = await api.get<ShowcaseResume[]>('/showcase');
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.getShowcase();
      }
      throw new Error(extractApiError(err, 'Failed to load showcase resumes.'));
    }
  },

  submitToShowcase: async (params: {
    resumeId: string;
    displayName?: string;
    headline?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    analysis?: ResumeAnalysis | null;
  }): Promise<ShowcaseResume> => {
    try {
      const response = await api.post<ShowcaseResume>('/showcase/submit', {
        resumeId: params.resumeId,
        displayName: params.displayName,
        headline: params.headline,
        linkedinUrl: params.linkedinUrl,
        githubUrl: params.githubUrl,
      });
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.submitShowcase(params);
      }
      throw new Error(extractApiError(err, 'Unable to submit resume to showcase.'));
    }
  },

  importFromGitHub: async (params: {
    username: string;
    targetRole?: string;
    linkedinUrl?: string;
  }): Promise<ShowcaseResume> => {
    try {
      const response = await api.post<ShowcaseResume>('/showcase/import-github', params);
      return response.data;
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return localFallbackService.importGitHubShowcase(params);
      }
      throw new Error(extractApiError(err, 'Unable to import public GitHub profile.'));
    }
  },
};
