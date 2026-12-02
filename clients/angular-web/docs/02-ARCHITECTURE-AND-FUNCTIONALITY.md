# OZen Angular Client — Architecture & Functionality Explained

This document explains **why** each Angular pattern and feature is used in `clients/angular-web` and **how** it works.

---

## 1. Standalone Components & Lazy Routing

### Why It Is Used
Modern Angular eliminates `NgModule` boilerplate. Standalone components with `loadComponent` lazy loading keep the initial bundle small and make each feature self-contained.

### How It Works
- `src/app/app.routes.ts` defines lazy-loaded routes for `login`, `register`, `dashboard`, `products`, and `profile`.
- Authenticated routes are nested inside `ShellLayoutComponent` (`src/app/shared/shell-layout.component.ts`), which provides the responsive sidebar, top header, and sign-out action.

---

## 2. Angular Signals for Reactive State

### Why It Is Used
Signals (`signal()`, `computed()`) provide fine-grained reactivity without manual RxJS `BehaviorSubject` subscriptions or `async` pipe boilerplate.

### How It Works
- `AuthService` (`src/app/core/services/auth.service.ts`) stores the current `UserProfile` in a `signal` and exposes `isAuthenticated` and `isAdmin` as `computed()` signals.
- `ToastService` (`src/app/core/services/toast.service.ts`) manages active toast notifications in a `signal<ToastMessage[]>`.

---

## 3. Functional Route Guards (`CanActivateFn`)

### Why It Is Used
Prevents unauthorized users from accessing protected views and keeps authenticated users out of `/login` and `/register`.

### How It Works (`src/app/core/guards/auth.guards.ts`)
- **`authGuard`**: Checks `auth.isAuthenticated()`; redirects to `/login` if false.
- **`adminGuard`**: Checks `auth.isAdmin()`; shows an Access Denied toast and redirects to `/dashboard` if false.
- **`guestGuard`**: Redirects already-authenticated users to `/dashboard`.

---

## 4. Functional HTTP Interceptors (`HttpInterceptorFn`)

Registered in `src/app/app.config.ts` via `provideHttpClient(withInterceptors([...]))`:

1. **`authInterceptor`** (`src/app/core/interceptors/auth.interceptor.ts`)
   - Clones outgoing requests targeting `environment.apiBaseUrl` and attaches `Authorization: Bearer <accessToken>`.
2. **`refreshTokenInterceptor`**
   - Intercepts `401 Unauthorized` responses (excluding `/auth/login`, `/auth/register`, `/auth/refresh`).
   - Uses a `BehaviorSubject<string | null>` lock (`isRefreshing`) so if multiple parallel API calls fail with `401` simultaneously, **only one** `POST /api/v1/auth/refresh` request is sent; the other requests wait for the new token and retry automatically.
   - If refresh fails, clears the session and redirects to `/login`.
3. **`errorInterceptor`**
   - Parses RFC 7807 `ProblemDetails` and `ValidationProblemDetails` returned by `OZen.ModularMonolith.Api`'s `GlobalExceptionHandler` and displays a user-friendly toast notification.

---

## 5. Server-Side Pagination & Debounced Search

- `ProductListComponent` (`src/app/features/products/product-list.component.ts`) debounces search input (`300ms`) to avoid redundant API calls while typing.
- Supports configurable page sizes (`5`, `10`, `25`, `50`), **First / Prev / numbered page / Next / Last** navigation, and displays the active `Showing X–Y of Z results` range.
