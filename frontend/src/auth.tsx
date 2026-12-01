import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { authApi } from './api';
import type { AuthResponse, User } from './types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readSession(): AuthResponse | null {
  const saved = localStorage.getItem('ham-booking-session');
  if (!saved) return null;
  try {
    const session = JSON.parse(saved) as AuthResponse;
    if (!session.token || !session.id || !session.role) throw new Error('Invalid session');
    return session;
  } catch {
    localStorage.removeItem('ham-booking-session');
    localStorage.removeItem('ham-booking-token');
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthResponse | null>(readSession);

  const persistSession = (next: AuthResponse) => {
    localStorage.setItem('ham-booking-session', JSON.stringify(next));
    localStorage.setItem('ham-booking-token', next.token);
    setSession(next);
  };

  const value = useMemo<AuthContextValue>(() => ({
    user: session ? { id: session.id, name: session.name, email: session.email, role: session.role } : null,
    token: session?.token ?? null,
    login: async (email, password) => persistSession(await authApi.login(email, password)),
    register: async (name, email, password) => persistSession(await authApi.register(name, email, password)),
    logout: () => {
      localStorage.removeItem('ham-booking-session');
      localStorage.removeItem('ham-booking-token');
      setSession(null);
    },
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
