using FluentValidation;
using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Features.Auth;

public sealed record LoginCommand(
    string Email,
    string Password) : ICommand<Result<AuthResponse>>;

public sealed class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    public LoginCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty();
    }
}

public sealed class LoginCommandHandler(
    IIdentityService identityService,
    IJwtTokenService jwtTokenService,
    IApplicationDbContext dbContext)
    : ICommandHandler<LoginCommand, Result<AuthResponse>>
{
    public async Task<Result<AuthResponse>> HandleAsync(
        LoginCommand command,
        CancellationToken cancellationToken = default)
    {
        var userResult = await identityService.ValidateCredentialsAsync(
            command.Email,
            command.Password,
            cancellationToken);

        if (userResult.IsFailure)
            return Result.Failure<AuthResponse>(userResult.Error);

        var user = userResult.Value;
        var tokens = jwtTokenService.GenerateTokens(user);

        dbContext.RefreshTokens.Add(new RefreshToken(
            user.UserId,
            tokens.RefreshTokenHash,
            tokens.RefreshTokenExpiresAtUtc));

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new AuthResponse(
            tokens.AccessToken,
            tokens.RefreshToken,
            tokens.AccessTokenExpiresAtUtc,
            user.UserId,
            user.Email,
            user.FullName,
            user.Roles));
    }
}

