import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { ProductsService } from '../../core/services/products.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-white">Products Catalog</h1>
          <p class="mt-1 text-sm text-slate-400">
            Search, sort, paginate, and manage products via ASP.NET Core 10 CQRS API.
          </p>
        </div>

        @if (auth.isAdmin()) {
          <button
            type="button"
            (click)="openCreateModal()"
            class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            + New Product
          </button>
        }
      </div>

      <!-- Filters -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (ngModelChange)="onFilterChange()"
          placeholder="Search by name or SKU..."
          class="w-full sm:w-72 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />

        <select
          [(ngModel)]="sortBy"
          (ngModelChange)="onFilterChange()"
          class="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="name">Sort by Name</option>
          <option value="price">Sort by Price</option>
          <option value="createdat">Sort by Created Date</option>
        </select>

        <button
          type="button"
          (click)="toggleSortDirection()"
          class="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          {{ sortDescending ? 'Descending ↓' : 'Ascending ↑' }}
        </button>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
        <table class="min-w-full divide-y divide-slate-800 text-left text-sm">
          <thead class="bg-slate-900 text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <th class="px-4 py-3.5">Name</th>
              <th class="px-4 py-3.5">SKU</th>
              <th class="px-4 py-3.5">Price</th>
              <th class="px-4 py-3.5">Stock</th>
              <th class="px-4 py-3.5">Status</th>
              @if (auth.isAdmin()) {
                <th class="px-4 py-3.5 text-right">Actions</th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/70">
            @if (loading()) {
              <tr>
                <td [attr.colspan]="auth.isAdmin() ? 6 : 5" class="px-4 py-8 text-center text-slate-400">
                  Loading products...
                </td>
              </tr>
            } @else if (products().length === 0) {
              <tr>
                <td [attr.colspan]="auth.isAdmin() ? 6 : 5" class="px-4 py-8 text-center text-slate-400">
                  No products found.
                </td>
              </tr>
            } @else {
              @for (item of products(); track item.id) {
                <tr class="hover:bg-slate-800/40">
                  <td class="px-4 py-3.5">
                    <p class="font-medium text-white">{{ item.name }}</p>
                    @if (item.description) {
                      <p class="text-xs text-slate-400 truncate max-w-xs">{{ item.description }}</p>
                    }
                  </td>
                  <td class="px-4 py-3.5 font-mono text-xs text-slate-300">{{ item.sku }}</td>
                  <td class="px-4 py-3.5 text-slate-200">{{ item.price | currency }}</td>
                  <td class="px-4 py-3.5 text-slate-300">{{ item.stockQuantity }}</td>
                  <td class="px-4 py-3.5">
                    <span
                      class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                      [class]="item.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-700 text-slate-300'"
                    >
                      {{ item.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  @if (auth.isAdmin()) {
                    <td class="px-4 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        (click)="openEditModal(item)"
                        class="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        (click)="deleteProduct(item)"
                        class="rounded-md border border-rose-500/30 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/60"
                      >
                        Delete
                      </button>
                    </td>
                  }
                </tr>
              }
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-slate-400">
        <div class="flex items-center gap-3">
          <span>
            Showing {{ startItem() }}–{{ endItem() }} of {{ totalCount() }} results
          </span>
          <select
            [(ngModel)]="pageSize"
            (ngModelChange)="onPageSizeChange()"
            class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white focus:border-indigo-500 focus:outline-none"
          >
            <option [ngValue]="5">5 / page</option>
            <option [ngValue]="10">10 / page</option>
            <option [ngValue]="25">25 / page</option>
            <option [ngValue]="50">50 / page</option>
          </select>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            [disabled]="pageNumber() <= 1"
            (click)="goToPage(1)"
            class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            First
          </button>
          <button
            type="button"
            [disabled]="pageNumber() <= 1"
            (click)="goToPage(pageNumber() - 1)"
            class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            Prev
          </button>
          @for (p of visiblePages(); track p) {
            <button
              type="button"
              (click)="goToPage(p)"
              class="min-w-[2rem] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
              [class]="
                p === pageNumber()
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              "
            >
              {{ p }}
            </button>
          }
          <button
            type="button"
            [disabled]="pageNumber() >= totalPages()"
            (click)="goToPage(pageNumber() + 1)"
            class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            Next
          </button>
          <button
            type="button"
            [disabled]="pageNumber() >= totalPages()"
            (click)="goToPage(totalPages())"
            class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            Last
          </button>
        </div>
      </div>

      <!-- Create / Edit Modal -->
      @if (modalOpen()) {
        <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
          <div class="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h2 class="text-lg font-semibold text-white">
              {{ editingId() ? 'Edit Product' : 'Create Product' }}
            </h2>

            <form [formGroup]="form" (ngSubmit)="saveProduct()" class="mt-4 space-y-4">
              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="block text-xs text-slate-400">Name</label>
                  <input
                    type="text"
                    formControlName="name"
                    class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="block text-xs text-slate-400">SKU</label>
                  <input
                    type="text"
                    formControlName="sku"
                    class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label class="block text-xs text-slate-400">Description</label>
                <textarea
                  rows="2"
                  formControlName="description"
                  class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                ></textarea>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="block text-xs text-slate-400">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    formControlName="price"
                    class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="block text-xs text-slate-400">Stock Quantity</label>
                  <input
                    type="number"
                    formControlName="stockQuantity"
                    class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              @if (editingId()) {
                <label class="flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" formControlName="isActive" class="rounded border-slate-700" />
                  Active product
                </label>
              }

              <div class="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  (click)="modalOpen.set(false)"
                  class="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="form.invalid || saving()"
                  class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {{ saving() ? 'Saving...' : 'Save' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `
})
export class ProductListComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly productsService = inject(ProductsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly pageNumber = signal(1);
  readonly totalPages = signal(1);
  readonly totalCount = signal(0);
  readonly modalOpen = signal(false);
  readonly editingId = signal<string | null>(null);

  searchTerm = '';
  sortBy = 'name';
  sortDescending = false;
  pageSize = 5;
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    sku: ['', [Validators.required, Validators.maxLength(64)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stockQuantity: [0, [Validators.required, Validators.min(0)]],
    isActive: [true]
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  startItem(): number {
    return this.totalCount() === 0 ? 0 : (this.pageNumber() - 1) * this.pageSize + 1;
  }

  endItem(): number {
    return Math.min(this.pageNumber() * this.pageSize, this.totalCount());
  }

  visiblePages(): number[] {
    const total = Math.max(1, this.totalPages());
    const current = this.pageNumber();
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productsService
      .getAll({
        pageNumber: this.pageNumber(),
        pageSize: this.pageSize,
        search: this.searchTerm,
        sortBy: this.sortBy,
        sortDescending: this.sortDescending
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.items);
          this.totalPages.set(res.totalPages);
          this.totalCount.set(res.totalCount);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  onFilterChange(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.pageNumber.set(1);
      this.loadProducts();
    }, 300);
  }

  onPageSizeChange(): void {
    this.pageNumber.set(1);
    this.loadProducts();
  }

  toggleSortDirection(): void {
    this.sortDescending = !this.sortDescending;
    this.loadProducts();
  }

  goToPage(page: number): void {
    this.pageNumber.set(page);
    this.loadProducts();
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', sku: '', description: '', price: 0, stockQuantity: 0, isActive: true });
    this.modalOpen.set(true);
  }

  openEditModal(product: Product): void {
    this.editingId.set(product.id);
    this.form.reset({
      name: product.name,
      sku: product.sku,
      description: product.description ?? '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      isActive: product.isActive
    });
    this.modalOpen.set(true);
  }

  saveProduct(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.getRawValue();
    const id = this.editingId();

    const request$ = id
      ? this.productsService.update(id, val)
      : this.productsService.create(val);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success('Success', id ? 'Product updated.' : 'Product created.');
        this.loadProducts();
      },
      error: () => this.saving.set(false)
    });
  }

  deleteProduct(product: Product): void {
    if (!confirm(`Delete "${product.name}"?`)) return;
    this.productsService.delete(product.id).subscribe({
      next: () => {
        this.toast.success('Deleted', `${product.name} removed.`);
        this.loadProducts();
      }
    });
  }
}
