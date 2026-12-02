namespace OZen.ModularMonolith.Application.Abstractions.Auth;

public sealed record TokenPair(
    string AccessToken,
    string RefreshToken,
    string RefreshTokenHash,
    DateTimeOffset AccessTokenExpiresAtUtc,
    DateTimeOffset RefreshTokenExpiresAtUtc);

/// <summary>
/// Generates JWT access tokens and cryptographically secure refresh tokens.
/// </summary>
public interface IJwtTokenService
{
    TokenPair GenerateTokens(AuthenticatedUser user);
    string HashToken(string rawToken);
}

