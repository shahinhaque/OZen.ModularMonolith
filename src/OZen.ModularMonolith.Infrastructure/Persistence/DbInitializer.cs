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
                new Product("4K USB-C Monitor", "MON-4K27-03", "27-inch IPS 4K display with 90W power delivery", 449.00m, 18),
                new Product("USB-C Docking Station", "DOC-USBC-04", "11-in-1 dual 4K HDMI hub with 100W PD", 149.99m, 25),
                new Product("Noise-Cancelling Headphones", "AUD-ANC-05", "Over-ear Bluetooth 5.3 ANC studio headphones", 249.00m, 32),
                new Product("Aluminum Laptop Stand", "STD-ALUM-06", "Foldable ventilated ergonomic desk riser", 45.00m, 120),
                new Product("NVMe External SSD 2TB", "SSD-NVME-07", "2000MB/s USB 3.2 Gen 2x2 portable drive", 179.99m, 40),
                new Product("Webcam 4K Pro", "CAM-4K60-08", "Auto-framing 4K HDR webcam with dual mics", 139.00m, 22),
                new Product("Desk Mat XL", "MAT-DESK-09", "Water-resistant stitched-edge wool felt pad", 29.99m, 150),
                new Product("GaN 140W Charger", "PWR-GAN-10", "3-port USB-C PD 3.1 fast wall adapter", 79.99m, 60),
                new Product("Monitor Light Bar", "LGT-BAR-11", "Asymmetric glare-free screen light with dimmer", 59.00m, 55),
                new Product("Condenser USB Microphone", "MIC-COND-12", "Cardioid podcast mic with shock mount", 119.00m, 28)
            );
            await dbContext.SaveChangesAsync();
            logger.LogInformation("Seeded 12 sample products.");
        }
    }
}

