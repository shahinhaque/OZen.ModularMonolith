using FluentValidation;
using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Features.Auth;

public sealed record RegisterCommand(
    string Email,
    string Password,
    string FullName) : ICommand<Result<AuthResponse>>;

public sealed class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(256);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Password must contain at least one uppercase letter.")
            .Matches("[a-z]").WithMessage("Password must contain at least one lowercase letter.")
            .Matches("[0-9]").WithMessage("Password must contain at least one digit.");

        RuleFor(x => x.FullName)
            .NotEmpty()
            .MaximumLength(150);
    }
}

public sealed class RegisterCommandHandler(
    IIdentityService identityService,
    IJwtTokenService jwtTokenService,
    IApplicationDbContext dbContext)
    : ICommandHandler<RegisterCommand, Result<AuthResponse>>
{
    public async Task<Result<AuthResponse>> HandleAsync(
        RegisterCommand command,
        CancellationToken cancellationToken = default)
    {
        var userResult = await identityService.RegisterUserAsync(
            command.Email,
            command.Password,
            command.FullName,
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

