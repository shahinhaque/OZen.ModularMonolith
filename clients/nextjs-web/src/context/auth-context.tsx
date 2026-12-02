'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { tokenStorage } from '@/lib/api-client';
import { authService } from '@/lib/services/auth-service';
import { LoginRequest, RegisterRequest, UserProfile } from '@/types/api';

interface Toast {
  id: number;
  type: 'success' | 'error';
  title: string;
  message: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile>;
  notify: (type: Toast['type'], title: string, message: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    setUser(tokenStorage.getUser<UserProfile>());
  }, []);

  const notify = (type: Toast['type'], title: string, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const login = async (payload: LoginRequest) => {
    const res = await authService.login(payload);
    setUser({
      userId: res.userId,
      email: res.email,
      fullName: res.fullName,
      roles: res.roles
    });
  };

  const register = async (payload: RegisterRequest) => {
    const res = await authService.register(payload);
    setUser({
      userId: res.userId,
      email: res.email,
      fullName: res.fullName,
      roles: res.roles
    });
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    router.push('/login');
  };

  const refreshProfile = async () => {
    const profile = await authService.getMe();
    setUser(profile);
    return profile;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.roles.includes('Admin') ?? false,
        login,
        register,
        logout,
        refreshProfile,
        notify
      }}
    >
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border px-4 py-3 shadow-xl backdrop-blur ${
              t.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
                : 'border-rose-500/40 bg-rose-950/90 text-rose-100'
            }`}
          >
            <p className="text-sm font-semibold">{t.title}</p>
            <p className="mt-0.5 text-xs opacity-90">{t.message}</p>
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AppProviders.');
  return ctx;
}
