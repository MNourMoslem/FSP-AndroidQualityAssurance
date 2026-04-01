import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';
import type { AuthUser } from '../services/api';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const KEYS = {
  ACCESS_TOKEN: 'aq_access_token',
  REFRESH_TOKEN: 'aq_refresh_token',
  USER: 'aq_user',
} as const;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem(KEYS.USER);
    const accessToken = localStorage.getItem(KEYS.ACCESS_TOKEN);
    if (storedUser && accessToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem(KEYS.USER);
      }
    }
    setIsLoading(false);
  }, []);

  const persistSession = (data: { accessToken: string; refreshToken: string; user: AuthUser }) => {
    localStorage.setItem(KEYS.ACCESS_TOKEN, data.accessToken);
    localStorage.setItem(KEYS.REFRESH_TOKEN, data.refreshToken);
    localStorage.setItem(KEYS.USER, JSON.stringify(data.user));
    setUser(data.user);
  };

  const clearSession = () => {
    localStorage.removeItem(KEYS.ACCESS_TOKEN);
    localStorage.removeItem(KEYS.REFRESH_TOKEN);
    localStorage.removeItem(KEYS.USER);
    setUser(null);
  };

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    persistSession(res);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await authApi.register(name, email, password);
    persistSession(res);
  }, []);

  const updateUser = useCallback((updated: AuthUser) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(updated));
    setUser(updated);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(KEYS.REFRESH_TOKEN);
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken);
      } catch {
        // Ignore server errors on logout — clear locally regardless
      }
    }
    clearSession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
