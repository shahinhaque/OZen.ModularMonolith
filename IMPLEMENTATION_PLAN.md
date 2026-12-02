# OZen Modular Monolith (ASP.NET Core 10) â€” Implementation Plan

This plan outlines the architecture, free/open-source tech stack, project structure, sample APIs, and documentation for building an enterprise-ready **ASP.NET Core 10** (`net10.0`, targeting `10.0.15` runtime/packages) Web API skeleton.

---

## 1. Core Architectural Decisions & Free Library Stack

Every library selected is **100% free and open-source** (MIT / Apache-2.0 / BSD) with zero commercial licensing restrictions:

| Concern | Choice | License | Why |
| :--- | :--- | :--- | :--- |
| **Framework** | ASP.NET Core 10 (`net10.0`) | MIT | Latest LTS-aligned platform with built-in OpenAPI, `IExceptionHandler`, Rate Limiting, and Health Checks. |
| **Architecture** | Clean Architecture (4 layers) | Pattern | Enforces the Dependency Rule: Domain & Application have zero dependency on Infrastructure or UI. |
| **CQRS & Mediator** | Custom Lightweight Dispatcher | In-house (MIT) | Zero external dependency; implements `ICommand<T>`, `IQuery<T>`, `IDispatcher`, and `IPipelineBehavior<,>` cleanly without commercial MediatR v13+ licensing. |
| **Validation** | `FluentValidation` | Apache-2.0 | Declarative, testable request validation integrated into the CQRS pipeline. |
| **Database (Code-First)** | `Microsoft.EntityFrameworkCore.Sqlite` | MIT | Zero-setup local file database for instant testing; easily swappable to SQL Server or PostgreSQL. |
| **AuthN & AuthZ** | ASP.NET Core Identity + JWT Bearer + Refresh Tokens | MIT | Industry-standard user/role management with short-lived JWT access tokens and database-backed refresh token rotation. |
| **API Docs** | `Microsoft.AspNetCore.OpenApi` + `Swashbuckle.AspNetCore.SwaggerUI` + `Scalar.AspNetCore` | MIT | Native .NET 10 OpenAPI document generation paired with classic Swagger UI (`/swagger`) and modern Scalar (`/scalar/v1`). |
| **Logging** | `Serilog.AspNetCore` | Apache-2.0 | Structured logging to console and rolling files with request enrichment. |
| **Error Handling** | Built-in `IExceptionHandler` + `ProblemDetails` | MIT | Standardized RFC 7807 JSON error responses without custom middleware boilerplate. |
| **Testing** | `xUnit` + `NSubstitute` + `Microsoft.AspNetCore.Mvc.Testing` | Apache-2.0 / BSD / MIT | Unit tests for handlers/validators and integration tests against an in-memory/test SQLite database. |

---

## 2. Solution & Folder Structure

```text
OZen.ModularMonolith.slnx
â”œâ”€â”€ IMPLEMENTATION_PLAN.md
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ 01-USAGE-GUIDELINE.md                 # How to run, migrate, test, and extend with new features
â”‚   â””â”€â”€ 02-ARCHITECTURE-AND-FUNCTIONALITY.md  # Deep-dive: Why & How each pattern/component works
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ OZen.ModularMonolith.Domain/                          # Enterprise business rules (0 external NuGet deps)
â”‚   â”‚   â”œâ”€â”€ Common/                           # BaseEntity, AuditableEntity, Result<T>, Error
â”‚   â”‚   â”œâ”€â”€ Entities/                         # Product, RefreshToken
â”‚   â”‚   â”œâ”€â”€ Enums/                            # UserRoles
â”‚   â”‚   â””â”€â”€ Exceptions/                       # DomainException, NotFoundException
â”‚   â”œâ”€â”€ OZen.ModularMonolith.Application/                     # Use cases & CQRS contracts
â”‚   â”‚   â”œâ”€â”€ Abstractions/
â”‚   â”‚   â”‚   â”œâ”€â”€ CQRS/                         # ICommand, IQuery, IHandler, IDispatcher, IPipelineBehavior
â”‚   â”‚   â”‚   â”œâ”€â”€ Auth/                         # IJwtTokenService, ICurrentUserService
â”‚   â”‚   â”‚   â””â”€â”€ Data/                         # IApplicationDbContext
â”‚   â”‚   â”œâ”€â”€ Behaviors/                        # ValidationBehavior, LoggingBehavior
â”‚   â”‚   â””â”€â”€ Features/
â”‚   â”‚       â”œâ”€â”€ Auth/                         # Register, Login, RefreshToken, Revoke, GetMe
â”‚   â”‚       â””â”€â”€ Products/                     # Create, Update, Delete, GetById, GetPagedList
â”‚   â”œâ”€â”€ OZen.ModularMonolith.Infrastructure/                  # External concerns (DB, Identity, JWT, Time)
â”‚   â”‚   â”œâ”€â”€ Auth/                             # ApplicationUser, JwtSettings, JwtTokenService, CurrentUserService
â”‚   â”‚   â”œâ”€â”€ Persistence/
â”‚   â”‚   â”‚   â”œâ”€â”€ ApplicationDbContext.cs       # IdentityDbContext + DbSets
â”‚   â”‚   â”‚   â”œâ”€â”€ Configurations/               # IEntityTypeConfiguration<T>
â”‚   â”‚   â”‚   â”œâ”€â”€ Interceptors/                 # AuditableEntityInterceptor
â”‚   â”‚   â”‚   â”œâ”€â”€ Migrations/                   # EF Core Code-First initial migration
â”‚   â”‚   â”‚   â””â”€â”€ DbInitializer.cs              # Seeds Roles (Admin, User) & default Admin account
â”‚   â”‚   â””â”€â”€ DependencyInjection.cs
â”‚   â””â”€â”€ OZen.ModularMonolith.Api/                             # Presentation / HTTP entry point
â”‚       â”œâ”€â”€ Controllers/
â”‚       â”‚   â”œâ”€â”€ AuthController.cs             # /api/v1/auth/*
â”‚       â”‚   â””â”€â”€ ProductsController.cs         # /api/v1/products/*
â”‚       â”œâ”€â”€ Infrastructure/
â”‚       â”‚   â”œâ”€â”€ BearerSecuritySchemeTransformer.cs # OpenAPI JWT Bearer scheme
â”‚       â”‚   â”œâ”€â”€ GlobalExceptionHandler.cs     # IExceptionHandler -> ProblemDetails
â”‚       â”‚   â””â”€â”€ ResultExtensions.cs           # Result<T> -> IActionResult / ProblemDetails
â”‚       â”œâ”€â”€ Program.cs                        # DI, Serilog, Auth, Swagger, Scalar, RateLimiter, HealthChecks
â”‚       â”œâ”€â”€ appsettings.json
â”‚       â””â”€â”€ OZen.ModularMonolith.Api.http                     # Ready-to-run HTTP requests for quick testing
â””â”€â”€ tests/
    â”œâ”€â”€ OZen.ModularMonolith.UnitTests/                       # Handler & Validator unit tests
    â””â”€â”€ OZen.ModularMonolith.IntegrationTests/                # End-to-end API tests via WebApplicationFactory
```

---

## 3. Sample APIs Included

### A. Authentication & Authorization (`/api/v1/auth`)
- `POST /api/v1/auth/register` â€” Registers a new user (assigns `User` role) and returns JWT + Refresh Token.
- `POST /api/v1/auth/login` â€” Authenticates credentials via `UserManager` / `SignInManager` and issues JWT + Refresh Token.
- `POST /api/v1/auth/refresh` â€” Validates & rotates the Refresh Token, issuing a new JWT pair.
- `POST /api/v1/auth/revoke` â€” Revokes an active Refresh Token (logout).
- `GET /api/v1/auth/me` â€” `[Authorize]` endpoint returning the current user's claims and roles.

### B. Sample Domain Resource (`/api/v1/products`)
- `GET /api/v1/products` â€” Paged, searchable, sortable product list (`PagedResult<ProductDto>`).
- `GET /api/v1/products/{id}` â€” Returns a single product or `404 ProblemDetails`.
- `POST /api/v1/products` â€” `[Authorize(Policy = "RequireAdminRole")]` creates a product with FluentValidation.
- `PUT /api/v1/products/{id}` â€” `[Authorize(Policy = "RequireAdminRole")]` updates a product.
- `DELETE /api/v1/products/{id}` â€” `[Authorize(Policy = "RequireAdminRole")]` deletes a product.

---

## 4. Two Comprehensive Markdown Guides

1. **`docs/01-USAGE-GUIDELINE.md`**
   - Prerequisites & quick start (`dotnet restore`, `dotnet build`, `dotnet run`).
   - Testing endpoints with Swagger UI (`/swagger`), Scalar UI (`/scalar/v1`), and `OZen.ModularMonolith.Api.http`.
   - Step-by-step recipe for adding a new feature across Domain â†’ Application â†’ Infrastructure â†’ API.
   - How to swap SQLite for SQL Server or PostgreSQL.
   - Running unit & integration tests.

2. **`docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md`**
   - Detailed explanation of **why** each pattern/library is used and **how** it is implemented.

---

## 5. Implementation Steps

1. Scaffold the `.NET 10` solution, projects, and NuGet package references.
2. Implement `OZen.ModularMonolith.Domain` (entities, base classes, `Result<T>`, exceptions).
3. Implement `OZen.ModularMonolith.Application` (custom CQRS dispatcher, pipeline behaviors, auth/db abstractions, Auth & Product features).
4. Implement `OZen.ModularMonolith.Infrastructure` (EF Core `ApplicationDbContext`, SQLite config, interceptors, Identity, JWT + Refresh Token service, initial migration & seeder).
5. Implement `OZen.ModularMonolith.Api` (Controllers, `GlobalExceptionHandler`, `Program.cs` wiring, `OZen.ModularMonolith.Api.http`).
6. Add `OZen.ModularMonolith.UnitTests` & `OZen.ModularMonolith.IntegrationTests` and verify `dotnet build` + `dotnet test` pass.
7. Write `docs/01-USAGE-GUIDELINE.md` and `docs/02-ARCHITECTURE-AND-FUNCTIONALITY.md`.

---

## 6. Modular Monolith Evolution & Production Hardening Roadmap

As **OZen Modular Monolith** grows beyond the starter skeleton, the following enhancements are recommended:
- **Module Isolation**: Split `Features/*` into self-contained modules (e.g., `OZen.Modules.Identity`, `OZen.Modules.Catalog`) with dedicated `DbContext`/schemas and in-process integration contracts.
- **Domain Events & Outbox**: Add `IDomainEvent` to `BaseEntity` and dispatch events via `SaveChangesInterceptor` for decoupled cross-module communication.
- **Soft Delete (`ISoftDeletable`)**: Intercept deletions in `AuditableEntityInterceptor` and apply EF Core global query filters.
- **Architecture Tests (`NetArchTest.Rules`)**: Enforce layer and module dependency rules automatically in CI.
- **Caching (`HybridCache`)**: Add L1/L2 caching for read-heavy queries.
- **Production Hardening**: Fail-fast `JwtSettings` validation (`ValidateOnStart()`), DB connectivity health check (`AddDbContextCheck`), Correlation IDs, and config-driven CORS origins.

---

## 7. Frontend Clients (`clients/`)

Two separate, production-structured frontend applications connected to `OZen.ModularMonolith.Api`:

1. **`clients/angular-web`** (Angular 19 + Standalone Components + Signals + Tailwind CSS)
   - Lazy routing + functional guards (`authGuard`, `guestGuard`).
   - Functional HTTP interceptors (`authInterceptor`, `refreshTokenInterceptor` with concurrent request lock, `errorInterceptor` for RFC 7807 `ProblemDetails`).
   - Professional dashboard UI: Login/Register, Dashboard overview, Products CRUD (Admin-gated) with search/sort/pagination, and Profile.
   - 2 Markdown guides in `clients/angular-web/docs/`.

2. **`clients/nextjs-web`** (Next.js App Router + TypeScript + Tailwind CSS)
   - Route groups `(auth)` and `(dashboard)` + Edge `middleware.ts`.
   - Centralized `api-client.ts` fetch interceptor with single-flight refresh token rotation and `ProblemDetails` error parsing.
   - Matching professional dashboard UI: Login/Register, Dashboard overview, Products CRUD (Admin-gated) with search/sort/pagination, and Profile.
   - 2 Markdown guides in `clients/nextjs-web/docs/`.

