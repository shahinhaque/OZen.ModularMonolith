import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProductsService } from '../../core/services/products.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
        <p class="mt-1 text-sm text-slate-400">
          Welcome back, <span class="text-slate-200 font-medium">{{ auth.user()?.fullName }}</span>.
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p class="text-xs font-medium uppercase tracking-wider text-slate-400">Total Products</p>
          <p class="mt-2 text-3xl font-bold text-white">{{ totalProducts() }}</p>
        </div>

        <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p class="text-xs font-medium uppercase tracking-wider text-slate-400">Active Role(s)</p>
          <p class="mt-2 text-lg font-semibold text-indigo-400">{{ auth.user()?.roles?.join(', ') }}</p>
        </div>

        <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p class="text-xs font-medium uppercase tracking-wider text-slate-400">Access Level</p>
          <p class="mt-2 text-lg font-semibold" [class]="auth.isAdmin() ? 'text-emerald-400' : 'text-amber-400'">
            {{ auth.isAdmin() ? 'Full Admin CRUD' : 'Read-Only Catalog' }}
          </p>
        </div>
      </div>

      <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <h2 class="text-base font-semibold text-white">Quick Actions</h2>
        <p class="mt-1 text-sm text-slate-400">
          Explore the paginated product catalog or inspect your JWT-authenticated user profile.
        </p>
        <div class="mt-4 flex flex-wrap gap-3">
          <a
            routerLink="/products"
            class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Manage Products
          </a>
          <a
            routerLink="/profile"
            class="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
          >
            View Profile
          </a>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly productsService = inject(ProductsService);

  readonly totalProducts = signal(0);

  ngOnInit(): void {
    this.productsService.getAll({ pageNumber: 1, pageSize: 1 }).subscribe({
      next: (res) => this.totalProducts.set(res.totalCount)
    });
  }
}
