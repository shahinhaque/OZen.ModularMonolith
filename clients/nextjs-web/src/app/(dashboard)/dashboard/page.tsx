'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { productsService } from '@/lib/services/products-service';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    productsService
      .getAll({ pageNumber: 1, pageSize: 1 })
      .then((res) => setTotalProducts(res.totalCount))
      .catch(() => {
        /* handled by api-client */
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          Welcome back, <span className="font-medium text-slate-200">{user?.fullName}</span>.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Products</p>
          <p className="mt-2 text-3xl font-bold text-white">{totalProducts}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Active Role(s)</p>
          <p className="mt-2 text-lg font-semibold text-indigo-400">{user?.roles.join(', ')}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Access Level</p>
          <p className={`mt-2 text-lg font-semibold ${isAdmin ? 'text-emerald-400' : 'text-amber-400'}`}>
            {isAdmin ? 'Full Admin CRUD' : 'Read-Only Catalog'}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <h2 className="text-base font-semibold text-white">Quick Actions</h2>
        <p className="mt-1 text-sm text-slate-400">
          Explore the paginated product catalog or inspect your JWT-authenticated user profile.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Manage Products
          </Link>
          <Link
            href="/profile"
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
          >
            View Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
