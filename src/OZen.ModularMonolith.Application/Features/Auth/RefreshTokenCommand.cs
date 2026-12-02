using FluentValidation;
using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Features.Auth;

public sealed record RefreshTokenCommand(string RefreshToken) : ICommand<Result<AuthResponse>>;

public sealed class RefreshTokenCommandValidator : AbstractValidator<RefreshTokenCommand>
{
    public RefreshTokenCommandValidator()
    {
        RuleFor(x => x.RefreshToken).NotEmpty();
    }
}

public sealed class RefreshTokenCommandHandler(
    IApplicationDbContext dbContext,
    IIdentityService identityService,
    IJwtTokenService jwtTokenService)
    : ICommandHandler<RefreshTokenCommand, Result<AuthResponse>>
{
    public async Task<Result<AuthResponse>> HandleAsync(
        RefreshTokenCommand command,
        CancellationToken cancellationToken = default)
    {
        var tokenHash = jwtTokenService.HashToken(command.RefreshToken);

        var existingToken = await dbContext.RefreshTokens
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, cancellationToken);

        if (existingToken is null || !existingToken.IsActive)
            return Result.Failure<AuthResponse>(Error.Unauthorized("Invalid or expired refresh token."));

        var userResult = await identityService.GetUserByIdAsync(existingToken.UserId, cancellationToken);
        if (userResult.IsFailure)
            return Result.Failure<AuthResponse>(Error.Unauthorized("User account is no longer available."));

        var user = userResult.Value;
        var newTokens = jwtTokenService.GenerateTokens(user);

        // Rotate: revoke old token and link to replacement
        existingToken.Revoke(newTokens.RefreshTokenHash);
        dbContext.RefreshTokens.Add(new RefreshToken(
            user.UserId,
            newTokens.RefreshTokenHash,
            newTokens.RefreshTokenExpiresAtUtc));

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new AuthResponse(
            newTokens.AccessToken,
            newTokens.RefreshToken,
            newTokens.AccessTokenExpiresAtUtc,
            user.UserId,
            user.Email,
            user.FullName,
            user.Roles));
    }
}

