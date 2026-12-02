'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/auth-context';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/products', label: 'Products Catalog' },
    { href: '/profile', label: 'My Profile' }
  ];

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-800/80 bg-slate-900/95 backdrop-blur transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
              OZ
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">OZen</p>
              <p className="text-[11px] text-slate-400">Modular Monolith</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="space-y-1 p-4">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center rounded-lg border px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-600/15 text-indigo-400 border-indigo-500/30'
                    : 'border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-slate-800 px-2.5 py-1.5 text-sm text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            Menu
          </button>
          <div className="hidden lg:block text-sm text-slate-400">
            Next.js App Router Client • Connected to ASP.NET Core 10 API
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-100">{user?.fullName}</p>
              <p className="text-xs text-slate-400">{user?.roles.join(', ')}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 hover:bg-rose-950/50 hover:text-rose-200"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
