# OZen.ModularMonolith (.NET 10)

A **100% free & open-source**, enterprise-ready **ASP.NET Core 10** (`net10.0`) **Modular Monolith** Web API built with **Clean Architecture**, a **zero-dependency custom CQRS Dispatcher**, **EF Core Code-First (SQLite)**, **ASP.NET Core Identity + JWT Bearer + Refresh Token Rotation**, **Swagger UI & Scalar**, and **2 frontend clients (Angular 19 & Next.js 16)**.

---

## Architecture Overview

| Component | Technology | Pattern / Role | Port / URL |
| :--- | :--- | :--- | :--- |
| **Backend API** | ASP.NET Core 10 + EF Core SQLite | **Clean Architecture (4 Layers) + Custom CQRS (`IDispatcher`)** — Auth, JWT, Refresh Rotation, Product CRUD, Rate Limiting, CORS (`ozen.db`) | `https://localhost:7112` |
| **API Docs** | OpenAPI + Swashbuckle + Scalar | Interactive API Explorer (`/swagger` with JWT Bearer **Authorize** + `/scalar/v1`) | `https://localhost:7112/swagger` |
| **Angular Client** | Angular 19 + Tailwind CSS | Standalone components, Signals, Guards, HTTP Interceptors (Bearer, Refresh, Error) | `http://localhost:4200` |
| **Next.js Client** | Next.js 16 + TypeScript + Tailwind CSS | App Router, Middleware, `api-client.ts` (single-flight refresh, ProblemDetails) | `http://localhost:3000` |

---

## Project Structure

```text
OZen.ModularMonolith/
├── OZen.ModularMonolith.slnx
├── IMPLEMENTATION_PLAN.md
├── README.md
├── docs/                                         # Backend Usage & Architecture Guides
│   ├── 01-USAGE-GUIDELINE.md
│   └── 02-ARCHITECTURE-AND-FUNCTIONALITY.md
├── src/
│   ├── OZen.ModularMonolith.Domain/              # Entities (Product, RefreshToken), Result<T>, Error, UserRoles, Exceptions
│   ├── OZen.ModularMonolith.Application/         # Custom CQRS Dispatcher, Behaviors (Logging, Validation), Validators, Features (Auth, Products)
│   ├── OZen.ModularMonolith.Infrastructure/      # EF Core SQLite DbContext, Migrations, AuditableEntityInterceptor, Identity, JWT, Seeder
│   └── OZen.ModularMonolith.Api/                 # Controllers (AuthController, ProductsController), GlobalExceptionHandler, OpenAPI + Swagger + Scalar
├── tests/
│   ├── OZen.ModularMonolith.UnitTests/           # Validator & Result unit tests (xUnit + NSubstitute)
│   └── OZen.ModularMonolith.IntegrationTests/    # End-to-end API tests via WebApplicationFactory
└── clients/
    ├── angular-web/                              # Angular 19 + Tailwind CSS
    │   ├── docs/ (01-USAGE-GUIDELINE.md, 02-ARCHITECTURE-AND-FUNCTIONALITY.md)
    │   └── src/
    │       ├── environments/environment.ts       # Backend API base URL
    │       └── app/
    │           ├── core/                         # guards/, interceptors/, models/, services/
    │           ├── features/                     # auth, dashboard, products, profile
    │           └── shared/                       # ShellLayoutComponent, ToastContainerComponent
    └── nextjs-web/                               # Next.js 16 + Tailwind CSS
        ├── docs/ (01-USAGE-GUIDELINE.md, 02-ARCHITECTURE-AND-FUNCTIONALITY.md)
        └── src/
            ├── middleware.ts                     # Route protection for dashboard & guest routes
            ├── context/auth-context.tsx          # AuthContext + Toast provider
            ├── lib/                              # api-client.ts (single-flight refresh), services/
            ├── types/api.ts                      # TypeScript DTOs & ProblemDetails
            └── app/                              # (auth)/login,register & (dashboard)/dashboard,products,profile
```

---

## Quick Start — Backend

```powershell
cd OZen.ModularMonolith
dotnet restore
dotnet build
dotnet test
dotnet run --project src/OZen.ModularMonolith.Api --launch-profile https
```

- **Backend API:** `https://localhost:7112`
- **Swagger UI:** `https://localhost:7112/swagger`
- **Scalar UI:** `https://localhost:7112/scalar/v1`
- **Health Check:** `https://localhost:7112/health`

---

## Quick Start — Frontend Clients

> Make sure the backend API (`https://localhost:7112`) is running first.

### 1. Angular 19 (`clients/angular-web`)
```powershell
cd clients/angular-web
npm install
npm start
```
- Open **http://localhost:4200**
- Production build: `npm run build`
- API URL config: `clients/angular-web/src/environments/environment.ts`

### 2. Next.js 16 (`clients/nextjs-web`)
```powershell
cd clients/nextjs-web
npm install
npm run dev
```
- Open **http://localhost:3000**
- Production build: `npm run build`
- API URL config: `clients/nextjs-web/.env.local` (see `.env.example`)

---

## Default Seeded Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ozen.local` | `Admin@1234` |

---

## Key Features Included

- **Clean Architecture (4 Layers):** `Domain`, `Application`, `Infrastructure`, and `Api` with strict inward dependencies.
- **Zero-Dependency Custom CQRS Dispatcher:** `IDispatcher`, `ICommand<T>`, `IQuery<T>`, and `IPipelineBehavior<,>` (`LoggingBehavior`, `ValidationBehavior`).
- **Result Pattern & RFC 7807 ProblemDetails:** Explicit `Result<T>` / `Error` handling plus `GlobalExceptionHandler` via `IExceptionHandler`.
- **EF Core 10 Code-First (SQLite):** `ApplicationDbContext`, `AuditableEntityInterceptor`, migrations, and automatic seeding.
- **JWT + Refresh Token Rotation:** HMAC-SHA256 access tokens, SHA-256 hashed refresh token rotation & revocation, and policy-based RBAC (`RequireAdminRole`, `RequireUserRole`).
- **Observability & Resilience:** `Serilog` (console + rolling files), Fixed-Window Rate Limiting, CORS, and `/health`.

---

## Detailed Documentation
- [Usage & Developer Guideline](docs/01-USAGE-GUIDELINE.md)
- [Architecture & Functionality Explained](docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md)
- [Implementation Plan & Roadmap](IMPLEMENTATION_PLAN.md)
- [Angular Client Usage](clients/angular-web/docs/01-USAGE-GUIDELINE.md) | [Angular Architecture](clients/angular-web/docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md)
- [Next.js Client Usage](clients/nextjs-web/docs/01-USAGE-GUIDELINE.md) | [Next.js Architecture](clients/nextjs-web/docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md)
