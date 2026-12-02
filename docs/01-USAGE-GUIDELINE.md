# OZen Modular Monolith â€” Usage & Developer Guideline

This guide explains how to set up, run, test, and extend the **OZen Modular Monolith** ASP.NET Core 10 API skeleton.

---

## 1. Prerequisites

- **.NET 10 SDK** (`10.0.x` or later) â€” verify with `dotnet --version`
- **EF Core CLI tool** (for creating new migrations):
  ```bash
  dotnet tool install --global dotnet-ef
  ```
- Optional: Visual Studio 2022/2026, JetBrains Rider, or VS Code with C# Dev Kit.

---

## 2. Quick Start

### 2.1 Restore, Build & Run
From the `OZen` root folder:

```bash
dotnet restore
dotnet build
dotnet run --project src/OZen.ModularMonolith.Api
```

On startup, `DbInitializer.InitializeDatabaseAsync()` automatically:
1. Applies any pending EF Core migrations to the SQLite database (`ozen.db`).
2. Seeds the `Admin` and `User` roles.
3. Seeds a default Admin account:
   - **Email**: `admin@ozen.local`
   - **Password**: `Admin@1234`
4. Seeds 3 sample products if the `Products` table is empty.

> [!IMPORTANT]
> Change `JwtSettings:SecretKey` in `src/OZen.ModularMonolith.Api/appsettings.json` (or use User Secrets / environment variables) before deploying to any shared or production environment.

---

## 3. Exploring & Testing the API

### Option A: Swagger UI & Scalar UI
When running in `Development` mode, open your browser to:
- **Swagger UI**: `https://localhost:<port>/swagger`
  - Click **Authorize** at the top right and paste your JWT `accessToken` (from `/api/v1/auth/login`) to test protected `[Authorize]` endpoints directly.
- **Scalar API Reference**: `https://localhost:<port>/scalar/v1`
- **Raw OpenAPI JSON**: `https://localhost:<port>/openapi/v1.json`
- **Health Check**: `https://localhost:<port>/health`

### Option B: Built-in `.http` File
Open `src/OZen.ModularMonolith.Api/OZen.ModularMonolith.Api.http` in VS Code (REST Client) or Visual Studio to execute pre-configured requests for:
- Health check
- Admin login (`POST /api/v1/auth/login`)
- Fetching current user profile (`GET /api/v1/auth/me`)
- Listing paged products (`GET /api/v1/products`)
- Creating a product (`POST /api/v1/products`)

---

## 4. Sample API Endpoints Overview

### Authentication (`/api/v1/auth`)
| Method | Route | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Anonymous | Registers a new user with the `User` role and returns JWT + Refresh Token. |
| `POST` | `/api/v1/auth/login` | Anonymous | Validates credentials and returns JWT + Refresh Token. |
| `POST` | `/api/v1/auth/refresh` | Anonymous | Rotates a valid Refresh Token and issues a new JWT + Refresh Token pair. |
| `POST` | `/api/v1/auth/revoke` | Authenticated | Revokes an active Refresh Token (logout). |
| `GET` | `/api/v1/auth/me` | Authenticated | Returns the current user's ID, email, name, and roles. |

### Products Sample Resource (`/api/v1/products`)
| Method | Route | Auth / Policy | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/products` | Anonymous | Paginated, searchable, sortable list (`pageNumber`, `pageSize`, `search`, `isActive`, `sortBy`, `sortDescending`). |
| `GET` | `/api/v1/products/{id}` | Anonymous | Returns a single product or `404 ProblemDetails`. |
| `POST` | `/api/v1/products` | `RequireAdminRole` | Creates a product (`201 Created`). |
| `PUT` | `/api/v1/products/{id}` | `RequireAdminRole` | Updates an existing product. |
| `DELETE` | `/api/v1/products/{id}` | `RequireAdminRole` | Deletes a product (`204 No Content`). |

---

## 5. How to Add a New Feature (Step-by-Step)

Suppose you want to add an **Orders** or **Categories** feature:

1. **Domain Layer (`src/OZen.ModularMonolith.Domain`)**
   - Create `Entities/Category.cs` inheriting `AuditableEntity` (or `BaseEntity`).
   - Encapsulate state changes in methods (e.g., `UpdateName(...)`) and throw `DomainException` on invariant violations.
2. **Application Layer (`src/OZen.ModularMonolith.Application`)**
   - Add `DbSet<Category> Categories { get; }` to `Abstractions/Data/IApplicationDbContext.cs`.
   - Create `Features/Categories/` with:
     - `CategoryDto.cs` + `ToDto()` mapping extension.
     - `CreateCategoryCommand.cs` (`ICommand<Result<CategoryDto>>`), its `AbstractValidator<CreateCategoryCommand>`, and `ICommandHandler<CreateCategoryCommand, Result<CategoryDto>>`.
     - `GetCategoriesQuery.cs` (`IQuery<Result<...>>`) and its `IQueryHandler<,>`.
   - *Note*: Handlers and validators are automatically discovered and registered by `OZen.ModularMonolith.Application/DependencyInjection.cs` via assembly scanning.
3. **Infrastructure Layer (`src/OZen.ModularMonolith.Infrastructure`)**
   - Add `public DbSet<Category> Categories => Set<Category>();` to `Persistence/ApplicationDbContext.cs`.
   - Create `Persistence/Configurations/CategoryConfiguration.cs` implementing `IEntityTypeConfiguration<Category>`.
   - Generate a new EF Core migration:
     ```bash
     dotnet ef migrations add AddCategories --project src/OZen.ModularMonolith.Infrastructure --startup-project src/OZen.ModularMonolith.Api --output-dir Persistence/Migrations
     ```
4. **API Layer (`src/OZen.ModularMonolith.Api`)**
   - Create `Controllers/CategoriesController.cs` injecting `IDispatcher`.
   - Return `result.ToActionResult(this)` for consistent HTTP status codes and `ProblemDetails`.

---

## 6. Switching Database Provider (SQLite â†’ SQL Server / PostgreSQL)

1. In `src/OZen.ModularMonolith.Infrastructure`, install `Microsoft.EntityFrameworkCore.SqlServer` (or `Npgsql.EntityFrameworkCore.PostgreSQL`).
2. In `src/OZen.ModularMonolith.Infrastructure/DependencyInjection.cs`, replace `options.UseSqlite(connectionString)` with `options.UseSqlServer(connectionString)` (or `UseNpgsql`).
3. Update `ConnectionStrings:DefaultConnection` in `src/OZen.ModularMonolith.Api/appsettings.json`.
4. Delete `Persistence/Migrations` and regenerate the initial migration for the target provider.

---

## 7. Running Tests

Run all unit and integration tests from the `OZen` root folder:

```bash
dotnet test
```

- **Unit Tests (`tests/OZen.ModularMonolith.UnitTests`)**: Fast, isolated tests for FluentValidation rules and `Result<T>` behavior.
- **Integration Tests (`tests/OZen.ModularMonolith.IntegrationTests`)**: Uses `WebApplicationFactory<Program>` with an isolated temporary SQLite database per test fixture to verify HTTP routing, JWT authentication, role authorization (`401`/`403`), product creation (`201`), and refresh token rotation.

