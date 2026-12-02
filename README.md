# OZen.ModularMonolith

An enterprise-ready **ASP.NET Core 10** (`net10.0`, `10.0.15`) Web API skeleton built with **Clean Architecture**, a **zero-dependency custom CQRS Dispatcher**, **EF Core Code-First (SQLite)**, **ASP.NET Core Identity + JWT Bearer + Refresh Token Rotation**, **Swagger UI & Scalar**, and **100% free & open-source** libraries.

---

## Features

- **Clean Architecture (4 Layers)**: `Domain`, `Application`, `Infrastructure`, and `Api` with strict inward dependencies.
- **Custom CQRS Dispatcher**: Lightweight `IDispatcher`, `ICommand<T>`, `IQuery<T>`, and `IPipelineBehavior<,>` (`LoggingBehavior`, `ValidationBehavior`) with zero commercial licensing dependencies.
- **Validation & Error Handling**: `FluentValidation` integrated into the CQRS pipeline + `.NET` `IExceptionHandler` returning RFC 7807 `ProblemDetails`.
- **Result Pattern**: Explicit `Result<T>` and `Error` types for predictable business failure handling.
- **EF Core 10 Code-First**: SQLite persistence (`ApplicationDbContext`), `IEntityTypeConfiguration<T>`, `AuditableEntityInterceptor`, initial migration, and automatic seeding.
- **Authentication & Authorization**: ASP.NET Core Identity, HMAC-SHA256 JWT access tokens, SHA-256 hashed refresh token rotation & revocation, and policy-based RBAC (`RequireAdminRole`, `RequireUserRole`).
- **Interactive API Docs**: OpenAPI (`/openapi/v1.json`), **Swagger UI** (`/swagger` with JWT Bearer **Authorize** support), and **Scalar** (`/scalar/v1`).
- **Observability & Resilience**: Structured logging with `Serilog` (console + rolling files), built-in Fixed Window Rate Limiting, CORS, and `/health` check.
- **Tests**: Unit tests (`xUnit` + `NSubstitute`) and end-to-end integration tests (`WebApplicationFactory<Program>`).

---

## Quick Start

```powershell
cd OZen.ModularMonolith
dotnet restore
dotnet build
dotnet test
dotnet run --project src/OZen.ModularMonolith.Api --launch-profile https
```

When running in `Development`, Swagger UI opens automatically at `https://localhost:7112/swagger` (Scalar is available at `https://localhost:7112/scalar/v1`).

### Seeded Admin Credentials
- **Email**: `admin@ozen.local`
- **Password**: `Admin@1234`

---

## Documentation

- [Usage & Developer Guideline](docs/01-USAGE-GUIDELINE.md) — Setup, testing with Swagger/Scalar/`.http`, adding new features, and switching database providers.
- [Architecture & Functionality Explained](docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md) — Deep-dive into **why** and **how** every pattern and library is used.
- [Implementation Plan & Roadmap](IMPLEMENTATION_PLAN.md) — Project blueprint and Modular Monolith evolution roadmap.

---

## Frontend Clients (`clients/`)

Make sure the backend API is running first (`https://localhost:7112`), then start either client in a separate terminal:

- **Angular 19 Client** (`clients/angular-web`) — Standalone + Signals + Tailwind CSS + HTTP Interceptors
  ```powershell
  cd clients/angular-web
  npm install
  npm start
  ```
  Opens at `http://localhost:4200`
  - [Angular Usage Guideline](clients/angular-web/docs/01-USAGE-GUIDELINE.md)
  - [Angular Architecture & Functionality](clients/angular-web/docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md)

- **Next.js 16 Client** (`clients/nextjs-web`) — App Router + TypeScript + Tailwind CSS + Fetch Interceptor
  ```powershell
  cd clients/nextjs-web
  npm install
  npm run dev
  ```
  Opens at `http://localhost:3000`
  - [Next.js Usage Guideline](clients/nextjs-web/docs/01-USAGE-GUIDELINE.md)
  - [Next.js Architecture & Functionality](clients/nextjs-web/docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md)

---

## Project Structures

### 1. Backend API (`src/` & `tests/`)

```text
OZen.ModularMonolith/
├── OZen.ModularMonolith.slnx
├── docs/                                     # 01-USAGE-GUIDELINE.md, 02-ARCHITECTURE-AND-FUNCTIONALITY.md
├── src/
│   ├── OZen.ModularMonolith.Domain/          # Entities, Result<T>, Error, UserRoles, Exceptions
│   ├── OZen.ModularMonolith.Application/     # Custom CQRS Dispatcher, Behaviors, Validators, Features (Auth, Products)
│   ├── OZen.ModularMonolith.Infrastructure/  # EF Core SQLite DbContext, Migrations, Identity, JWT, Seeder
│   └── OZen.ModularMonolith.Api/             # Controllers, GlobalExceptionHandler, OpenAPI + Swagger + Scalar
└── tests/
    ├── OZen.ModularMonolith.UnitTests/       # Validator & Result unit tests
    └── OZen.ModularMonolith.IntegrationTests/# End-to-end API tests via WebApplicationFactory
```

### 2. Angular 19 Client (`clients/angular-web/`)

```text
clients/angular-web/
├── docs/                                     # 01-USAGE-GUIDELINE.md, 02-ARCHITECTURE-AND-FUNCTIONALITY.md
└── src/
    ├── environments/environment.ts           # Backend API base URL
    └── app/
        ├── core/
        │   ├── guards/                       # authGuard, adminGuard, guestGuard
        │   ├── interceptors/                 # authInterceptor, refreshTokenInterceptor, errorInterceptor
        │   ├── models/                       # TypeScript DTOs & ProblemDetails
        │   └── services/                     # AuthService (Signals), ProductsService, ToastService
        ├── features/                         # auth (login/register), dashboard, products, profile
        └── shared/                           # ShellLayoutComponent, ToastContainerComponent
```

### 3. Next.js 16 Client (`clients/nextjs-web/`)

```text
clients/nextjs-web/
├── docs/                                     # 01-USAGE-GUIDELINE.md, 02-ARCHITECTURE-AND-FUNCTIONALITY.md
└── src/
    ├── middleware.ts                         # Route protection for dashboard & guest routes
    ├── context/auth-context.tsx              # AuthContext + Toast provider
    ├── lib/
    │   ├── api-client.ts                     # Fetch interceptor (Bearer, single-flight refresh, ProblemDetails)
    │   └── services/                         # auth-service.ts, products-service.ts
    ├── types/api.ts                          # TypeScript DTOs & ProblemDetails
    └── app/
        ├── (auth)/                           # login/page.tsx, register/page.tsx
        └── (dashboard)/                      # layout.tsx, dashboard/page.tsx, products/page.tsx, profile/page.tsx
```
