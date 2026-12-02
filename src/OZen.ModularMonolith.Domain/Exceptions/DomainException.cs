namespace OZen.ModularMonolith.Domain.Exceptions;

/// <summary>
/// Exception thrown when a domain invariant or business rule is violated.
/// </summary>
public class DomainException(string message) : Exception(message);

