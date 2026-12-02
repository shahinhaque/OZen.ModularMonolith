# OZen Modular Monolith â€” Architecture & Functionality Explained

This document explains **why** each architectural pattern, library, and feature is used in the **OZen Modular Monolith** ASP.NET Core 10 skeleton, and **how** it works under the hood.

---

## 1. Clean Architecture & The Dependency Rule

### Why It Is Used
Traditional N-tier applications often couple business logic directly to database schemas, ORMs, or HTTP controllers. Clean Architecture isolates core business rules so that frameworks, databases, and UI can evolve independently and business logic remains easily testable.

### How It Works in OZen
Dependencies point strictly **inward**:
- **`OZen.ModularMonolith.Domain`** (Core): Zero external NuGet dependencies. Contains entities (`Product`, `RefreshToken`), base classes (`BaseEntity`, `AuditableEntity`), `Result<T>` / `Error`, role constants (`UserRoles`), and domain exceptions (`DomainException`, `NotFoundException`).
- **`OZen.ModularMonolith.Application`** (Use Cases): Depends only on `OZen.ModularMonolith.Domain`. Defines CQRS contracts, pipeline behaviors, validators, and abstractions (`IApplicationDbContext`, `IIdentityService`, `IJwtTokenService`, `ICurrentUserService`).
- **`OZen.ModularMonolith.Infrastructure`** (External Concerns): Implements `Application` abstractions using EF Core SQLite, ASP.NET Core Identity, JWT Bearer authentication, and `SaveChangesInterceptor`.
- **`OZen.ModularMonolith.Api`** (Presentation): Thin HTTP layer that wires DI, middleware, OpenAPI/Scalar, and routes HTTP requests to `IDispatcher`.

---

## 2. Custom Lightweight CQRS Dispatcher & Pipeline Behaviors

### Why It Is Used
1. **CQRS (Command Query Responsibility Segregation)** separates state-mutating operations (`ICommand<TResponse>`) from read-only operations (`IQuery<TResponse>`), keeping each handler focused, small, and single-purpose.
2. **Custom Dispatcher vs Paid Libraries**: Popular third-party mediator libraries (such as MediatR v13+) transitioned to commercial/dual licensing. Our custom `Dispatcher` provides the exact same clean decoupling and `IPipelineBehavior<TRequest, TResponse>` middleware pipeline in ~70 lines of code with **zero external dependencies** and **zero licensing cost**.

### How It Works
- `IDispatcher` (`src/OZen.ModularMonolith.Application/Abstractions/CQRS/Dispatcher.cs`) caches compiled reflection delegates per request type and resolves `ICommandHandler<,>` or `IQueryHandler<,>` from `IServiceProvider`.
- Registered `IPipelineBehavior<TRequest, TResponse>` implementations wrap the handler execution in registration order:
  1. **`LoggingBehavior`**: Logs request start, execution time in milliseconds, and warnings on `Result.IsFailure`.
  2. **`ValidationBehavior`**: Runs all `FluentValidation` `IValidator<TRequest>` instances before the handler executes; throws `ValidationException` if any rules fail.

---

## 3. The `Result<T>` Pattern vs Exceptions

### Why It Is Used
Throwing exceptions for expected business outcomes (e.g., "Product not found", "Duplicate SKU", "Invalid password") incurs stack-trace overhead and obscures control flow. Exceptions should be reserved for truly unexpected failures or structural validation guards.

### How It Works
- `Result` and `Result<TValue>` (`src/OZen.ModularMonolith.Domain/Common/Result.cs`) explicitly represent success or failure carrying a structured `Error(Code, Message)`.
- In `OZen.ModularMonolith.Api/Infrastructure/ResultExtensions.cs`, `result.ToActionResult(this)` maps `Error.Code` (`NotFound`, `Conflict`, `Unauthorized`, `Forbidden`, `Validation`) to the corresponding HTTP status code (`404`, `409`, `401`, `403`, `400`) formatted as RFC 7807 `ProblemDetails`.

---

## 4. EF Core Code-First, Configurations & Audit Interceptor

### Why It Is Used
- **Code-First Migrations** keep the database schema version-controlled alongside C# domain models.
- **`IEntityTypeConfiguration<T>`** keeps `ApplicationDbContext` clean by isolating table/column/index rules per entity.
- **`SaveChangesInterceptor`** centralizes cross-cutting audit fields (`CreatedAtUtc`, `CreatedBy`, `LastModifiedAtUtc`, `LastModifiedBy`) so handlers never have to set them manually.

### How It Works
- `ApplicationDbContext` (`src/OZen.ModularMonolith.Infrastructure/Persistence/ApplicationDbContext.cs`) inherits `IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>` and implements `IApplicationDbContext`.
- `AuditableEntityInterceptor` inspects `ChangeTracker.Entries<AuditableEntity>()` during `SaveChangesAsync` and stamps timestamps and the current actor from `ICurrentUserService`.
- **SQL Projection for Pagination**: `GetProductsQueryHandler` uses `.AsNoTracking()` and projects directly to `new ProductDto(...)` in SQL before `ToListAsync()`, avoiding full entity materialization.
- **SQLite** is configured for zero-setup local execution (`ozen.db`) and can be swapped to SQL Server or PostgreSQL in `DependencyInjection.cs`.

---

## 5. Authentication & Authorization (Identity + JWT + Refresh Tokens)

### Why It Is Used
Stateless **JWT Bearer** access tokens provide fast, scalable API authentication, while short access token lifetimes (15 minutes) paired with **database-backed Refresh Token Rotation** ensure compromised tokens cannot be reused indefinitely and users can be logged out/revoked immediately.

### How It Works
- **ASP.NET Core Identity** manages password hashing, user uniqueness, and roles (`UserRoles.Admin`, `UserRoles.User`).
- **`JwtTokenService`** issues signed HMAC-SHA256 JWT access tokens containing `sub`, `email`, `jti`, `NameIdentifier`, `Name`, and `Role` claims, plus a 64-byte cryptographically random refresh token.
- **Security**: Only the **SHA-256 hash** of the refresh token is stored in the `RefreshTokens` table. On `/api/v1/auth/refresh`, the old token is marked `RevokedAtUtc` and linked via `ReplacedByTokenHash` to the newly issued token (rotation).
- **Policy-Based Authorization**: Policies (`RequireAdminRole`, `RequireUserRole`) are defined in `OZen.ModularMonolith.Infrastructure/DependencyInjection.cs` and enforced declaratively on controller actions via `[Authorize(Policy = "RequireAdminRole")]`.

---

## 6. Global Exception Handling & RFC 7807 `ProblemDetails`

### Why It Is Used
Unhandled exceptions should never leak raw stack traces to API consumers, and every error response should follow a consistent JSON schema.

### How It Works
- `GlobalExceptionHandler` (`src/OZen.ModularMonolith.Api/Infrastructure/GlobalExceptionHandler.cs`) implements .NET's built-in `IExceptionHandler`.
- It maps:
  - `FluentValidation.ValidationException` â†’ `400 Bad Request` (`ValidationProblemDetails` with field-level `errors`)
  - `NotFoundException` â†’ `404 Not Found`
  - `DomainException` â†’ `400 Bad Request`
  - All other exceptions â†’ `500 Internal Server Error` (logged as `Error` via Serilog, safe generic message returned to client).

---

## 7. Observability, Resilience & API Documentation (100% Free Stack)

- **Structured Logging (`Serilog.AspNetCore`)**: Writes structured logs to Console and daily rolling files (`logs/ozen-.log`), enriched with HTTP request metadata via `UseSerilogRequestLogging()`.
- **OpenAPI + Swagger UI + Scalar (`Microsoft.AspNetCore.OpenApi` + `Swashbuckle.AspNetCore.SwaggerUI` + `Scalar.AspNetCore`)**: Uses .NET 10's native OpenAPI generator (`/openapi/v1.json`) paired with both classic **Swagger UI** (`/swagger`) and modern **Scalar** (`/scalar/v1`), all MIT-licensed. A custom `BearerSecuritySchemeTransformer` (`IOpenApiDocumentTransformer`) injects the JWT Bearer security definition so developers can authenticate directly inside the UI.
- **Rate Limiting**: Built-in ASP.NET Core `FixedWindowLimiter` (`60 requests/minute` per client) returning `429 Too Many Requests`.
- **Health Checks**: Built-in `/health` endpoint for container orchestrators and uptime monitors.

---

## 8. Modular Monolith Design & Recommended Extensions

**OZen Modular Monolith** is structured so you get the operational simplicity of a single deployable API while keeping clean boundaries between business capabilities (`Auth` / Identity and `Products` / Catalog).

When scaling this skeleton to a large multi-team codebase, consider adding:
1. **Dedicated Module Projects / Schemas**: Give each bounded context its own `DbContext` / database schema and expose only public application contracts to other modules.
2. **Domain Events & In-Process Messaging**: Publish `IDomainEvent` notifications from entities via an EF Core `SaveChangesInterceptor` so modules react to changes without tight coupling.
3. **Soft Delete (`ISoftDeletable`)**: Mark records deleted (`IsDeleted`, `DeletedAtUtc`) instead of hard-deleting rows, paired with EF Core global query filters.
4. **Architecture Fitness Tests (`NetArchTest.Rules`)**: Automatically verify in CI that `Domain` and `Application` never leak dependencies on `Infrastructure` or `Api`.
5. **Caching (`HybridCache`) & Production Hardening**: Add `HybridCache` for read-heavy queries, `ValidateOnStart()` for `JwtSettings`, EF Core DB health checks, Correlation IDs, and environment-specific CORS origins.

