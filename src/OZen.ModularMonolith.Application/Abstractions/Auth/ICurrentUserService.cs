namespace OZen.ModularMonolith.Application.Abstractions.Auth;

/// <summary>
/// Provides access to the currently authenticated HTTP user's identity and roles.
/// </summary>
public interface ICurrentUserService
{
    Guid? UserId { get; }
    string? Email { get; }
    bool IsAuthenticated { get; }
    IReadOnlyList<string> Roles { get; }
}

