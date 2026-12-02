using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.Application.Abstractions.Auth;

public sealed record AuthenticatedUser(
    Guid UserId,
    string Email,
    string FullName,
    IReadOnlyList<string> Roles);

/// <summary>
/// Abstracts ASP.NET Core Identity operations from the Application layer.
/// </summary>
public interface IIdentityService
{
    Task<Result<AuthenticatedUser>> RegisterUserAsync(
        string email,
        string password,
        string fullName,
        CancellationToken cancellationToken = default);

    Task<Result<AuthenticatedUser>> ValidateCredentialsAsync(
        string email,
        string password,
        CancellationToken cancellationToken = default);

    Task<Result<AuthenticatedUser>> GetUserByIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}

