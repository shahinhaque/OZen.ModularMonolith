namespace OZen.ModularMonolith.Domain.Common;

/// <summary>
/// Base class for all domain entities with a strongly-typed Guid identifier.
/// </summary>
public abstract class BaseEntity
{
    public Guid Id { get; protected set; } = Guid.NewGuid();
}

