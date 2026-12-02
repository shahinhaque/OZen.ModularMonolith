using OZen.ModularMonolith.Application.Abstractions.Auth;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.Application.Features.Auth;

public sealed record GetCurrentUserQuery : IQuery<Result<UserProfileDto>>;

public sealed class GetCurrentUserQueryHandler(
    ICurrentUserService currentUserService,
    IIdentityService identityService)
    : IQueryHandler<GetCurrentUserQuery, Result<UserProfileDto>>
{
    public async Task<Result<UserProfileDto>> HandleAsync(
        GetCurrentUserQuery query,
        CancellationToken cancellationToken = default)
    {
        if (!currentUserService.IsAuthenticated || currentUserService.UserId is null)
            return Result.Failure<UserProfileDto>(Error.Unauthorized());

        var userResult = await identityService.GetUserByIdAsync(
            currentUserService.UserId.Value,
            cancellationToken);

        if (userResult.IsFailure)
            return Result.Failure<UserProfileDto>(userResult.Error);

        var user = userResult.Value;
        return Result.Success(new UserProfileDto(
            user.UserId,
            user.Email,
            user.FullName,
            user.Roles));
    }
}

