import React, { createContext, useContext, useMemo, useState } from 'react';
import { api } from './lib/api';
import type { User } from './lib/types';

type AuthContextValue = { user: User | null; login: (email: string, password: string) => Promise<void>; logout: () => void };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('traceback_user');
    if (!stored) return null;
    try { return JSON.parse(stored) as User; }
    catch { localStorage.removeItem('traceback_user'); localStorage.removeItem('traceback_token'); return null; }
  });
  const value = useMemo(() => ({
    user,
    login: async (email: string, password: string) => {
      const result = await api<{ accessToken: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem('traceback_token', result.accessToken);
      localStorage.setItem('traceback_user', JSON.stringify(result.user));
      setUser(result.user);
    },
    logout: () => { localStorage.removeItem('traceback_token'); localStorage.removeItem('traceback_user'); setUser(null); },
  }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return value;
}
