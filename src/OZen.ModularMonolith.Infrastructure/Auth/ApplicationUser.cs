using Microsoft.AspNetCore.Identity;

namespace OZen.ModularMonolith.Infrastructure.Auth;

/// <summary>
/// ASP.NET Core Identity user entity extended with application-specific profile properties.
/// </summary>
public sealed class ApplicationUser : IdentityUser<Guid>
{
    public string FullName { get; set; } = string.Empty;
}

