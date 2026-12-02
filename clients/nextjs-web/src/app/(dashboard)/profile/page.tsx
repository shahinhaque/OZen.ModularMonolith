'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/auth-context';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();

  useEffect(() => {
    refreshProfile().catch(() => {
      /* handled by api-client */
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">My Profile</h1>
        <p className="mt-1 text-sm text-slate-400">Live identity details fetched from GET /api/v1/auth/me.</p>
      </div>

      {user && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Full Name</p>
            <p className="mt-1 text-base font-medium text-white">{user.fullName}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Email</p>
            <p className="mt-1 text-base text-slate-200">{user.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">User ID</p>
            <p className="mt-1 font-mono text-xs text-slate-300">{user.userId}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Roles</p>
            <div className="mt-2 flex gap-2">
              {user.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
