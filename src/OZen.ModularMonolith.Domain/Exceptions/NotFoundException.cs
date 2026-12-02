namespace OZen.ModularMonolith.Domain.Exceptions;

/// <summary>
/// Exception thrown when a requested domain entity does not exist.
/// </summary>
public sealed class NotFoundException(string entityName, object key)
    : Exception($"{entityName} ({key}) was not found.");

