import axios, { type AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class BackendUnavailableError extends Error {
  constructor(message = 'Backend API is unavailable on this static host.') {
    super(message);
    this.name = 'BackendUnavailableError';
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 6000,
});

let cachedCsrfToken: string | null = null;
let csrfPromise: Promise<string> | null = null;
let staticModeDetected = false;

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function isStaticFallbackActive(): boolean {
  return staticModeDetected;
}

export function resetStaticFallbackForTests(): void {
  staticModeDetected = false;
  cachedCsrfToken = null;
}

export async function ensureCsrfToken(): Promise<string> {
  if (staticModeDetected) {
    throw new BackendUnavailableError();
  }
  const fromCookie = readCookie('__Host-ats_csrf') || readCookie('ats_csrf');
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) return cachedCsrfToken;

  if (!csrfPromise) {
    csrfPromise = api
      .get<{ csrfToken?: string }>('/auth/csrf')
      .then((res) => {
        if (!res.data || typeof res.data.csrfToken !== 'string') {
          staticModeDetected = true;
          throw new BackendUnavailableError();
        }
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
  if (staticModeDetected) {
    return Promise.reject(new BackendUnavailableError());
  }
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && !config.url?.endsWith('/auth/csrf')) {
    try {
      const token = await ensureCsrfToken();
      if (token) {
        config.headers.set('X-CSRF-Token', token);
      }
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return Promise.reject(err);
      }
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const contentType = String(response.headers?.['content-type'] || '');
    if (
      contentType.includes('text/html') ||
      (typeof response.data === 'string' && response.data.trimStart().startsWith('<'))
    ) {
      staticModeDetected = true;
      return Promise.reject(new BackendUnavailableError());
    }
    return response;
  },
  (error) => {
    if (isBackendUnavailableError(error)) {
      staticModeDetected = true;
    }
    return Promise.reject(error);
  }
);

export function isBackendUnavailableError(err: unknown): boolean {
  if (err instanceof BackendUnavailableError) return true;
  const axiosErr = err as AxiosError | undefined;
  if (!axiosErr) return false;
  if (!axiosErr.response) return true;
  const status = axiosErr.response.status;
  const headers = (axiosErr.response.headers || {}) as Record<string, unknown>;
  const contentType = String(headers['content-type'] || '');
  if (status === 405) return true;
  if ((status === 404 || status === 200) && contentType.includes('text/html')) {
    return true;
  }
  if (
    status >= 500 &&
    (Boolean(headers['x-vercel-error']) || !contentType.includes('application/json'))
  ) {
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
