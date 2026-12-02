using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Exceptions;

namespace OZen.ModularMonolith.Domain.Entities;

/// <summary>
/// Sample domain entity representing a catalog product.
/// Demonstrates encapsulated state mutations and audit tracking.
/// </summary>
public sealed class Product : AuditableEntity
{
    private Product() { } // Required by EF Core

    public Product(string name, string sku, string? description, decimal price, int stockQuantity)
    {
        UpdateDetails(name, sku, description, price, stockQuantity);
    }

    public string Name { get; private set; } = string.Empty;
    public string Sku { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public decimal Price { get; private set; }
    public int StockQuantity { get; private set; }
    public bool IsActive { get; private set; } = true;

    public void UpdateDetails(string name, string sku, string? description, decimal price, int stockQuantity)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Product name cannot be empty.");

        if (string.IsNullOrWhiteSpace(sku))
            throw new DomainException("Product SKU cannot be empty.");

        if (price < 0)
            throw new DomainException("Product price cannot be negative.");

        if (stockQuantity < 0)
            throw new DomainException("Stock quantity cannot be negative.");

        Name = name.Trim();
        Sku = sku.Trim().ToUpperInvariant();
        Description = description?.Trim();
        Price = price;
        StockQuantity = stockQuantity;
    }

    public void Deactivate() => IsActive = false;
    public void Activate() => IsActive = true;
}

