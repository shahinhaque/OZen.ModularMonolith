import { Component, inject } from '@angular/core';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="rounded-xl border px-4 py-3 shadow-xl backdrop-blur transition-all"
          [class]="
            toast.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
              : toast.type === 'error'
                ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
                : 'border-sky-500/40 bg-sky-950/90 text-sky-100'
          "
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-sm font-semibold">{{ toast.title }}</p>
              <p class="mt-0.5 text-xs opacity-90">{{ toast.message }}</p>
            </div>
            <button
              type="button"
              (click)="toastService.dismiss(toast.id)"
              class="text-xs opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
