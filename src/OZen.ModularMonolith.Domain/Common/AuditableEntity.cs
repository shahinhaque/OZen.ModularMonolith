namespace OZen.ModularMonolith.Domain.Common;

/// <summary>
/// Base class for entities that track creation and modification timestamps and actors.
/// Populated automatically by the EF Core AuditableEntityInterceptor.
/// </summary>
public abstract class AuditableEntity : BaseEntity
{
    public DateTimeOffset CreatedAtUtc { get; set; }
    public string? CreatedBy { get; set; }
    public DateTimeOffset? LastModifiedAtUtc { get; set; }
    public string? LastModifiedBy { get; set; }
}

