# OZen Next.js Client — Architecture & Functionality Explained

This document explains **why** each Next.js pattern and feature is used in `clients/nextjs-web` and **how** it works.

---

## 1. App Router & Route Groups

### Why It Is Used
Next.js App Router uses React Server/Client Components and file-system routing. Route groups `(auth)` and `(dashboard)` allow separate layouts (clean centered auth cards vs. full sidebar dashboard shell) without affecting URL paths.

### How It Works
- `src/app/(auth)/login/page.tsx` and `register/page.tsx` render standalone auth screens.
- `src/app/(dashboard)/layout.tsx` wraps `/dashboard`, `/products`, and `/profile` in the responsive sidebar + topbar shell.
- `src/app/layout.tsx` wraps the entire app in `AppProviders` (`AuthContext` + global toast notifications).

---

## 2. Edge Route Protection (`src/middleware.ts`)

### Why It Is Used
Redirects unauthenticated users before protected dashboard pages render, and keeps signed-in users out of `/login` and `/register`.

### How It Works
- On login/register, `tokenStorage.saveSession()` sets a `ozen_auth_session=1` cookie alongside token storage.
- `src/middleware.ts` checks `request.cookies.has('ozen_auth_session')` at the routing layer and redirects to `/login` or `/dashboard` accordingly.

---

## 3. Centralized `fetch` Interceptor (`src/lib/api-client.ts`)

### Why It Is Used
Native `fetch` does not ship with built-in request/response interceptors like Axios or Angular's `HttpClient`. Wrapping `fetch` in `apiRequest<T>()` gives a single, zero-dependency place for auth headers, token rotation, and error normalization.

### How It Works
1. **Bearer Token Injection**: Automatically reads `accessToken` and sets `Authorization: Bearer <token>`.
2. **Single-Flight Refresh Token Rotation**:
   - When any API call returns `401 Unauthorized`, `apiRequest` checks a module-level `refreshPromise`.
   - If multiple requests fail with `401` concurrently, they all await the **same** `POST /api/v1/auth/refresh` call (preventing duplicate rotation failures).
   - Once the new token pair is saved, the original request is retried once. If refresh fails, the session is cleared and the user is redirected to `/login`.
3. **RFC 7807 `ProblemDetails` Parsing**:
   - Extracts `detail` and field-level `errors` from `OZen.ModularMonolith.Api` responses into a typed `ApiError`.

---

## 4. Global Auth & Toast Context (`src/context/auth-context.tsx`)

- Exposes `user`, `isAuthenticated`, `isAdmin`, `login()`, `register()`, `logout()`, `refreshProfile()`, and `notify()` via `useAuth()`.
- `isAdmin` gates Admin-only UI controls (`+ New Product`, `Edit`, `Delete`) to match the backend's `RequireAdminRole` policy.

---

## 5. Server-Side Pagination & Debounced Search

- `ProductsPage` (`src/app/(dashboard)/products/page.tsx`) debounces search input (`300ms`) via `useEffect` to prevent redundant API calls while typing.
- Supports configurable page sizes (`5`, `10`, `25`, `50`), **First / Prev / numbered page / Next / Last** navigation, and displays the active `Showing X–Y of Z results` range.
