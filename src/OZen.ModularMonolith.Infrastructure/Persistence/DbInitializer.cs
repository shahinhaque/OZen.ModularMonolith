using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using OZen.ModularMonolith.Domain.Entities;
using OZen.ModularMonolith.Domain.Enums;
using OZen.ModularMonolith.Infrastructure.Auth;

namespace OZen.ModularMonolith.Infrastructure.Persistence;

/// <summary>
/// Applies pending EF Core migrations and seeds default roles, admin user, and sample products.
/// </summary>
public static class DbInitializer
{
    public static async Task InitializeDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var provider = scope.ServiceProvider;
        var logger = provider.GetRequiredService<ILogger<ApplicationDbContext>>();

        var dbContext = provider.GetRequiredService<ApplicationDbContext>();
        await dbContext.Database.MigrateAsync();

        var roleManager = provider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
        foreach (var role in UserRoles.All)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole<Guid>(role));
            }
        }

        var userManager = provider.GetRequiredService<UserManager<ApplicationUser>>();
        const string adminEmail = "admin@ozen.local";

        if (await userManager.FindByEmailAsync(adminEmail) is null)
        {
            var admin = new ApplicationUser
            {
                Id = Guid.NewGuid(),
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "OZen System Admin",
                EmailConfirmed = true
            };

            var result = await userManager.CreateAsync(admin, "Admin@1234");
            if (result.Succeeded)
            {
                await userManager.AddToRolesAsync(admin, [UserRoles.Admin, UserRoles.User]);
                logger.LogInformation("Seeded default Admin user: {Email}", adminEmail);
            }
        }

        if (!await dbContext.Products.AnyAsync())
        {
            dbContext.Products.AddRange(
                new Product("Mechanical Keyboard", "KEY-MECH-01", "Tactile 75% wireless mechanical keyboard", 129.99m, 45),
                new Product("Ergonomic Mouse", "MOU-ERGO-02", "Vertical wireless mouse with adjustable DPI", 69.50m, 80),
                new Product("4K USB-C Monitor", "MON-4K27-03", "27-inch IPS 4K display with 90W power delivery", 449.00m, 18)
            );
            await dbContext.SaveChangesAsync();
            logger.LogInformation("Seeded 3 sample products.");
        }
    }
}

