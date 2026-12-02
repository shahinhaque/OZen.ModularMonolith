using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.Infrastructure.Persistence.Interceptors;

/// <summary>
/// Automatically populates CreatedAtUtc, CreatedBy, LastModifiedAtUtc, and LastModifiedBy
/// on all <see cref="AuditableEntity"/> instances during SaveChanges.
/// </summary>
public sealed class AuditableEntityInterceptor(ICurrentUserService currentUserService)
    : SaveChangesInterceptor
{
    public override InterceptionResult<int> SavingChanges(
        DbContextEventData eventData,
        InterceptionResult<int> result)
    {
        UpdateAuditFields(eventData.Context);
        return base.SavingChanges(eventData, result);
    }

    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        UpdateAuditFields(eventData.Context);
        return base.SavingChangesAsync(eventData, result, cancellationToken);
    }

    private void UpdateAuditFields(DbContext? context)
    {
        if (context is null)
            return;

        var utcNow = DateTimeOffset.UtcNow;
        var actor = currentUserService.Email ?? currentUserService.UserId?.ToString() ?? "system";

        foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = utcNow;
                entry.Entity.CreatedBy = actor;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.LastModifiedAtUtc = utcNow;
                entry.Entity.LastModifiedBy = actor;
            }
        }
    }
}

