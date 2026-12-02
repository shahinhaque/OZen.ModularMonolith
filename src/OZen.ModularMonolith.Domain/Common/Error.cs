namespace OZen.ModularMonolith.Domain.Common;

/// <summary>
/// Represents a structured domain or application error.
/// </summary>
public sealed record Error(string Code, string Message)
{
    public static readonly Error None = new(string.Empty, string.Empty);

    public static Error NotFound(string entity, object key) =>
        new("NotFound", $"{entity} with identifier '{key}' was not found.");

    public static Error Validation(string message) =>
        new("Validation", message);

    public static Error Conflict(string message) =>
        new("Conflict", message);

    public static Error Unauthorized(string message = "Unauthorized access.") =>
        new("Unauthorized", message);

    public static Error Forbidden(string message = "You do not have permission to perform this action.") =>
        new("Forbidden", message);

    public static Error Failure(string message) =>
        new("Failure", message);
}

