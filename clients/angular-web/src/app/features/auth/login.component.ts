import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div class="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
        <div class="mb-6 text-center">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            OZ
          </div>
          <h1 class="text-2xl font-bold tracking-tight text-white">Welcome back</h1>
          <p class="mt-1 text-sm text-slate-400">Sign in to OZen Modular Monolith</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="block text-xs font-medium uppercase tracking-wider text-slate-400">Email</label>
            <input
              type="email"
              formControlName="email"
              placeholder="admin@ozen.local"
              class="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-medium uppercase tracking-wider text-slate-400">Password</label>
            <input
              type="password"
              formControlName="password"
              placeholder="••••••••"
              class="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            [disabled]="form.invalid || loading()"
            class="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="mt-4 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400">
          <p class="font-medium text-slate-300">Seeded Admin Demo:</p>
          <p>admin&#64;ozen.local / Admin&#64;1234</p>
        </div>

        <p class="mt-6 text-center text-sm text-slate-400">
          Don't have an account?
          <a routerLink="/register" class="font-medium text-indigo-400 hover:text-indigo-300">Create one</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['admin@ozen.local', [Validators.required, Validators.email]],
    password: ['Admin@1234', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Signed In', 'Welcome back to OZen.');
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
