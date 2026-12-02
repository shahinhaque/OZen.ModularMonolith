namespace OZen.ModularMonolith.Application.Features.Auth;

public sealed record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTimeOffset AccessTokenExpiresAtUtc,
    Guid UserId,
    string Email,
    string FullName,
    IReadOnlyList<string> Roles);

public sealed record UserProfileDto(
    Guid UserId,
    string Email,
    string FullName,
    IReadOnlyList<string> Roles);

