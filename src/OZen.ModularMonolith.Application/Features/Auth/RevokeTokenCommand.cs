using FluentValidation;
using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.Application.Features.Auth;

public sealed record RevokeTokenCommand(string RefreshToken) : ICommand<Result>;

public sealed class RevokeTokenCommandValidator : AbstractValidator<RevokeTokenCommand>
{
    public RevokeTokenCommandValidator()
    {
        RuleFor(x => x.RefreshToken).NotEmpty();
    }
}

public sealed class RevokeTokenCommandHandler(
    IApplicationDbContext dbContext,
    IJwtTokenService jwtTokenService)
    : ICommandHandler<RevokeTokenCommand, Result>
{
    public async Task<Result> HandleAsync(
        RevokeTokenCommand command,
        CancellationToken cancellationToken = default)
    {
        var tokenHash = jwtTokenService.HashToken(command.RefreshToken);

        var existingToken = await dbContext.RefreshTokens
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, cancellationToken);

        if (existingToken is null || !existingToken.IsActive)
            return Result.Failure(Error.NotFound("RefreshToken", "provided"));

        existingToken.Revoke();
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

