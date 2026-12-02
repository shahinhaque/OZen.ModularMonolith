# OZen Next.js Client — Usage & Developer Guideline

This guide explains how to run, configure, build, and extend the **Next.js App Router** (`clients/nextjs-web`) frontend connected to the **OZen.ModularMonolith** ASP.NET Core 10 API.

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
cd OZen.ModularMonolith/clients/nextjs-web
npm install
npm run dev
```

Open your browser to `http://localhost:3000`.
- Default seeded Admin login (pre-filled on `/login` for quick testing):
  - **Email**: `admin@ozen.local`
  - **Password**: `Admin@1234`
- Or click **Create one** (`/register`) to register a standard `User` account (read-only on Products).

---

## 3. Environment Configuration

Copy `.env.example` to `.env.local` (already created for local dev):
```env
NEXT_PUBLIC_API_URL=https://localhost:7112/api/v1
```
Update `NEXT_PUBLIC_API_URL` if your backend runs on a different port or domain.

---

## 4. Available Routes & Protection

| Route | Protection | Description |
| :--- | :--- | :--- |
| `/login` | Guest-only (`middleware.ts`) | Sign in with email/password |
| `/register` | Guest-only (`middleware.ts`) | Register a new `User` account |
| `/dashboard` | Protected (`middleware.ts`) | Overview KPIs and quick actions |
| `/products` | Protected (`middleware.ts`) | Search, sort, paginate products; Create/Edit/Delete visible only for `Admin` |
| `/profile` | Protected (`middleware.ts`) | Live user profile fetched from `GET /api/v1/auth/me` |

---

## 5. How to Add a New Feature

1. **Types**: Add TypeScript interfaces in `src/types/api.ts`.
2. **Service**: Create a service module in `src/lib/services/` using `apiRequest<T>(...)` from `src/lib/api-client.ts`.
   - *Note*: Bearer token injection, 401 refresh rotation, and `ProblemDetails` parsing are handled automatically by `apiRequest`.
3. **Page**: Create a new page under `src/app/(dashboard)/<feature>/page.tsx` so it inherits the shared `AppShell` sidebar/topbar layout.
4. **Middleware**: Add the new route prefix to `PROTECTED_PATHS` and `config.matcher` in `src/middleware.ts`.

---

## 6. Production Build

```powershell
npm run build
npm start
```
