import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, ensureCsrfToken, extractApiError, isBackendUnavailableError } from '../services/api';
import { localFallbackService } from '../services/localFallback';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'email' | 'plan'>>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  backendMode: 'api' | 'local';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [backendMode, setBackendMode] = useState<'api' | 'local'>('api');

  useEffect(() => {
    let active = true;

    // Clean up any legacy insecure token/user entries from older versions
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {
      // Ignore storage errors
    }

    const bootstrapSession = async () => {
      try {
        await ensureCsrfToken();
        const res = await api.get<{ user: User }>('/auth/me');
        if (active) {
          setUser(res.data.user);
          setBackendMode('api');
        }
      } catch (err) {
        if (!active) return;
        if (isBackendUnavailableError(err)) {
          setBackendMode('local');
          setUser(localFallbackService.getUser());
        } else {
          setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void bootstrapSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await api.post<{ user: User }>('/auth/login', { email, password });
      setBackendMode('api');
      setUser(res.data.user);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        setBackendMode('local');
        setUser(localFallbackService.login(email));
        return;
      }
      throw new Error(extractApiError(err, 'Invalid email or password.'));
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const res = await api.post<{ user: User }>('/auth/signup', { name, email, password });
      setBackendMode('api');
      setUser(res.data.user);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        setBackendMode('local');
        setUser(localFallbackService.signup(name, email));
        return;
      }
      throw new Error(extractApiError(err, 'Unable to create account.'));
    }
  }, []);

  const loginDemo = useCallback(async () => {
    try {
      const res = await api.post<{ user: User }>('/auth/demo');
      setBackendMode('api');
      setUser(res.data.user);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        setBackendMode('local');
        setUser(localFallbackService.demo());
        return;
      }
      throw new Error(extractApiError(err, 'Unable to start demo session.'));
    }
  }, []);

  const updateProfile = useCallback(async (patch: Partial<Pick<User, 'name' | 'email' | 'plan'>>) => {
    try {
      const res = await api.patch<{ user: User }>('/auth/profile', patch);
      setUser(res.data.user);
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        setUser(localFallbackService.updateProfile(patch));
        return;
      }
      throw new Error(extractApiError(err, 'Failed to update profile.'));
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return;
      }
      throw new Error(extractApiError(err, 'Failed to update password.'));
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local state regardless of network status
    } finally {
      localFallbackService.logout();
      setUser(null);
      window.location.href = '/login';
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        loginDemo,
        updateProfile,
        changePassword,
        logout,
        isAuthenticated: !!user,
        isLoading,
        backendMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
