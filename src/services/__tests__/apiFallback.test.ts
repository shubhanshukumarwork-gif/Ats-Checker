import { describe, it, expect, beforeEach } from 'vitest';
import {
  BackendUnavailableError,
  isBackendUnavailableError,
  resetStaticFallbackForTests,
} from '../api.ts';

describe('static host fallback detection', () => {
  beforeEach(() => {
    resetStaticFallbackForTests();
  });

  it('treats BackendUnavailableError and SPA HTML 200/404/405 responses as static fallback', () => {
    expect(isBackendUnavailableError(new BackendUnavailableError())).toBe(true);
    expect(
      isBackendUnavailableError({
        response: { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } },
      })
    ).toBe(true);
    expect(
      isBackendUnavailableError({
        response: { status: 404, headers: { 'content-type': 'text/html' } },
      })
    ).toBe(true);
    expect(
      isBackendUnavailableError({
        response: { status: 405, headers: {} },
      })
    ).toBe(true);
    expect(
      isBackendUnavailableError({
        response: { status: 401, headers: { 'content-type': 'application/json' } },
      })
    ).toBe(false);
  });
});
