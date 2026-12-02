using Microsoft.AspNetCore.Identity;
using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Enums;

namespace OZen.ModularMonolith.Infrastructure.Auth;

public sealed class IdentityService(UserManager<ApplicationUser> userManager) : IIdentityService
{
    public async Task<Result<AuthenticatedUser>> RegisterUserAsync(
        string email,
        string password,
        string fullName,
        CancellationToken cancellationToken = default)
    {
        var existingUser = await userManager.FindByEmailAsync(email);
        if (existingUser is not null)
            return Result.Failure<AuthenticatedUser>(Error.Conflict($"Email '{email}' is already registered."));

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            UserName = email.Trim(),
            Email = email.Trim(),
            FullName = fullName.Trim(),
            EmailConfirmed = true
        };

        var createResult = await userManager.CreateAsync(user, password);
        if (!createResult.Succeeded)
        {
            var errors = string.Join("; ", createResult.Errors.Select(e => e.Description));
            return Result.Failure<AuthenticatedUser>(Error.Validation(errors));
        }

        await userManager.AddToRoleAsync(user, UserRoles.User);
        var roles = await userManager.GetRolesAsync(user);

        return Result.Success(new AuthenticatedUser(
            user.Id,
            user.Email!,
            user.FullName,
            roles.ToList()));
    }

    public async Task<Result<AuthenticatedUser>> ValidateCredentialsAsync(
        string email,
        string password,
        CancellationToken cancellationToken = default)
    {
        var user = await userManager.FindByEmailAsync(email);
        if (user is null)
            return Result.Failure<AuthenticatedUser>(Error.Unauthorized("Invalid email or password."));

        var isValidPassword = await userManager.CheckPasswordAsync(user, password);
        if (!isValidPassword)
            return Result.Failure<AuthenticatedUser>(Error.Unauthorized("Invalid email or password."));

        var roles = await userManager.GetRolesAsync(user);

        return Result.Success(new AuthenticatedUser(
            user.Id,
            user.Email!,
            user.FullName,
            roles.ToList()));
    }

    public async Task<Result<AuthenticatedUser>> GetUserByIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Result.Failure<AuthenticatedUser>(Error.NotFound("User", userId));

        var roles = await userManager.GetRolesAsync(user);

        return Result.Success(new AuthenticatedUser(
            user.Id,
            user.Email!,
            user.FullName,
            roles.ToList()));
    }
}

