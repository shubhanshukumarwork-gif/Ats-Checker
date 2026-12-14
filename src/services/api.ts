import axios, { type AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

let cachedCsrfToken: string | null = null;
let csrfPromise: Promise<string> | null = null;

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function ensureCsrfToken(): Promise<string> {
  const fromCookie = readCookie('__Host-ats_csrf') || readCookie('ats_csrf');
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) return cachedCsrfToken;

  if (!csrfPromise) {
    csrfPromise = api
      .get<{ csrfToken: string }>('/auth/csrf')
      .then((res) => {
        cachedCsrfToken = res.data.csrfToken;
        return res.data.csrfToken;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && !config.url?.endsWith('/auth/csrf')) {
    try {
      const token = await ensureCsrfToken();
      if (token) {
        config.headers.set('X-CSRF-Token', token);
      }
    } catch {
      // Allow static fallback detection in callers if /api is unavailable
    }
  }
  return config;
});

export function isBackendUnavailableError(err: unknown): boolean {
  const axiosErr = err as AxiosError | undefined;
  if (!axiosErr) return false;
  if (!axiosErr.response) return true; // Network / connection refused
  const contentType = String(axiosErr.response.headers?.['content-type'] || '');
  // Static hosts (e.g. Firebase Hosting SPA rewrite) return 404 or index.html for /api/*
  if (axiosErr.response.status === 404 && contentType.includes('text/html')) {
    return true;
  }
  return false;
}

export function extractApiError(err: unknown, fallbackMessage: string): string {
  const axiosErr = err as AxiosError<{ error?: string }>;
  const serverMsg = axiosErr?.response?.data?.error;
  if (typeof serverMsg === 'string' && serverMsg.trim()) {
    return serverMsg;
  }
  return fallbackMessage;
}
