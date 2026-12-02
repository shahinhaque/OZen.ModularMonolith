import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-shell-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex bg-slate-950 text-slate-100">
      <!-- Sidebar -->
      <aside
        class="fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-800/80 bg-slate-900/95 backdrop-blur transition-transform lg:static lg:translate-x-0"
        [class.-translate-x-full]="!sidebarOpen()"
        [class.translate-x-0]="sidebarOpen()"
      >
        <div class="flex h-16 items-center justify-between border-b border-slate-800 px-6">
          <div class="flex items-center gap-2.5">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
              OZ
            </div>
            <div>
              <p class="text-sm font-semibold tracking-tight">OZen</p>
              <p class="text-[11px] text-slate-400">Modular Monolith</p>
            </div>
          </div>
          <button
            type="button"
            (click)="sidebarOpen.set(false)"
            class="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav class="space-y-1 p-4">
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-indigo-600/15 text-indigo-400 border-indigo-500/30"
            class="flex items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
            (click)="sidebarOpen.set(false)"
          >
            <span>Dashboard</span>
          </a>
          <a
            routerLink="/products"
            routerLinkActive="bg-indigo-600/15 text-indigo-400 border-indigo-500/30"
            class="flex items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
            (click)="sidebarOpen.set(false)"
          >
            <span>Products Catalog</span>
          </a>
          <a
            routerLink="/profile"
            routerLinkActive="bg-indigo-600/15 text-indigo-400 border-indigo-500/30"
            class="flex items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
            (click)="sidebarOpen.set(false)"
          >
            <span>My Profile</span>
          </a>
        </nav>
      </aside>

      <!-- Main content -->
      <div class="flex flex-1 flex-col min-w-0">
        <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            (click)="sidebarOpen.set(true)"
            class="rounded-lg border border-slate-800 px-2.5 py-1.5 text-sm text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            Menu
          </button>
          <div class="hidden lg:block text-sm text-slate-400">
            Angular 19 Client • Connected to ASP.NET Core 10 API
          </div>
          <div class="flex items-center gap-3">
            <div class="text-right hidden sm:block">
              <p class="text-sm font-medium text-slate-100">{{ auth.user()?.fullName }}</p>
              <p class="text-xs text-slate-400">{{ auth.user()?.roles?.join(', ') }}</p>
            </div>
            <button
              type="button"
              (click)="auth.logout()"
              class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 hover:bg-rose-950/50 hover:text-rose-200"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main class="flex-1 p-4 sm:p-6 lg:p-8">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class ShellLayoutComponent {
  readonly auth = inject(AuthService);
  readonly sidebarOpen = signal(false);
}
