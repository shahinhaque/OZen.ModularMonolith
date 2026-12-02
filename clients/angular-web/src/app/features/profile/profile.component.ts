import { Component, OnInit, inject, signal } from '@angular/core';
import { UserProfile } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  template: `
    <div class="max-w-2xl space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white">My Profile</h1>
        <p class="mt-1 text-sm text-slate-400">Live identity details fetched from GET /api/v1/auth/me.</p>
      </div>

      @if (profile(); as user) {
        <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div>
            <p class="text-xs uppercase tracking-wider text-slate-400">Full Name</p>
            <p class="mt-1 text-base font-medium text-white">{{ user.fullName }}</p>
          </div>
          <div>
            <p class="text-xs uppercase tracking-wider text-slate-400">Email</p>
            <p class="mt-1 text-base text-slate-200">{{ user.email }}</p>
          </div>
          <div>
            <p class="text-xs uppercase tracking-wider text-slate-400">User ID</p>
            <p class="mt-1 font-mono text-xs text-slate-300">{{ user.userId }}</p>
          </div>
          <div>
            <p class="text-xs uppercase tracking-wider text-slate-400">Roles</p>
            <div class="mt-2 flex gap-2">
              @for (role of user.roles; track role) {
                <span class="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300">
                  {{ role }}
                </span>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class ProfileComponent implements OnInit {
  private readonly auth = inject(AuthService);
  readonly profile = signal<UserProfile | null>(this.auth.user());

  ngOnInit(): void {
    this.auth.fetchProfile().subscribe({
      next: (user) => this.profile.set(user)
    });
  }
}
