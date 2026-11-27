'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getCurrentUser, loginUser, logoutUser, registerUser, updateProfile as updateProfileRepo } from '@/lib/data/users';
import { useDataVersion } from '@/lib/hooks/use-data';
import type { User } from '@/lib/types';

interface AuthContextValue {
  /** The logged-in customer, or null for guests. */
  user: User | null;
  /** False until the session has been read from storage. */
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'email' | 'phone' | 'childName'>>) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const version = `${useDataVersion('session')}:${useDataVersion('users')}`;
  const [state, setState] = useState<{ user: User | null; ready: boolean }>({ user: null, ready: false });

  useEffect(() => {
    let active = true;
    getCurrentUser().then((user) => {
      if (active) setState({ user, ready: true });
    });
    return () => {
      active = false;
    };
  }, [version]);

  const login = useCallback(async (email: string, password: string) => {
    const user = await loginUser(email, password);
    setState({ user, ready: true });
    return user;
  }, []);

  const register = useCallback(async (input: { name: string; email: string; password: string }) => {
    const user = await registerUser(input);
    setState({ user, ready: true });
    return user;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setState({ user: null, ready: true });
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<User, 'name' | 'email' | 'phone' | 'childName'>>) => {
      if (!state.user) throw new Error('Niet ingelogd');
      const user = await updateProfileRepo(state.user.id, patch);
      setState({ user, ready: true });
      return user;
    },
    [state.user],
  );

  const value = useMemo(
    () => ({ user: state.user, ready: state.ready, login, register, logout, updateProfile }),
    [state, login, register, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
