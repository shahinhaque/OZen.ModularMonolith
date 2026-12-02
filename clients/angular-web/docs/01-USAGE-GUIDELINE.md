# OZen Angular Client — Usage & Developer Guideline

This guide explains how to run, configure, test, and extend the **Angular 19** (`clients/angular-web`) frontend connected to the **OZen.ModularMonolith** ASP.NET Core 10 API.

---

## 1. Prerequisites

- **Node.js** `v20.17+` and **npm** `v10+`
- Running **OZen.ModularMonolith.Api** backend:
  ```powershell
  cd OZen.ModularMonolith
  dotnet run --project src/OZen.ModularMonolith.Api --launch-profile https
  ```

---

## 2. Quick Start

```powershell
cd OZen.ModularMonolith/clients/angular-web
npm install
npm start
```

Open your browser to `http://localhost:4200`.
- Default seeded Admin login (pre-filled on `/login` for quick testing):
  - **Email**: `admin@ozen.local`
  - **Password**: `Admin@1234`
- Or click **Create one** (`/register`) to register a standard `User` account (read-only on Products).

---

## 3. Environment Configuration

API URL is configured in `src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiBaseUrl: 'https://localhost:7112/api/v1'
};
```
Update `apiBaseUrl` if your backend runs on a different port or domain.

---

## 4. Available Routes & Role Behavior

| Route | Guard | Description |
| :--- | :--- | :--- |
| `/login` | `guestGuard` | Sign in with email/password |
| `/register` | `guestGuard` | Register a new `User` account |
| `/dashboard` | `authGuard` | Overview KPIs and quick navigation |
| `/products` | `authGuard` | Search, sort, paginate products; Create/Edit/Delete visible only for `Admin` |
| `/profile` | `authGuard` | Live user profile fetched from `GET /api/v1/auth/me` |

---

## 5. How to Add a New Feature

1. **Model**: Add TypeScript interfaces in `src/app/core/models/`.
2. **Service**: Create a `@Injectable({ providedIn: 'root' })` service in `src/app/core/services/` injecting `HttpClient` and using `environment.apiBaseUrl`.
   - *Note*: Bearer tokens, 401 refresh rotation, and `ProblemDetails` error toasts are applied automatically by the global HTTP interceptors.
3. **Component**: Create a standalone component in `src/app/features/<feature>/`.
4. **Route**: Register a lazy-loaded route inside `src/app/app.routes.ts` under `ShellLayoutComponent` with `authGuard` (and `adminGuard` if admin-only).

---

## 6. Production Build

```powershell
npm run build
```
Output is generated in `dist/angular-web/browser`.
