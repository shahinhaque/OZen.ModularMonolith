using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Abstractions.Data;

/// <summary>
/// Database abstraction exposed to Application layer handlers.
/// </summary>
public interface IApplicationDbContext
{
    DbSet<Product> Products { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

