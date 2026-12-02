namespace OZen.ModularMonolith.Domain.Enums;

/// <summary>
/// Standard application role constants used for RBAC and policy-based authorization.
/// </summary>
public static class UserRoles
{
    public const string Admin = "Admin";
    public const string User = "User";

    public static readonly IReadOnlyList<string> All = [Admin, User];
}

