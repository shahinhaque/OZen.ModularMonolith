using OZen.ModularMonolith.Application.Features.Products;

namespace OZen.ModularMonolith.UnitTests;

public sealed class CreateProductCommandValidatorTests
{
    private readonly CreateProductCommandValidator _validator = new();

    [Fact]
    public async Task Validate_ValidCommand_ShouldPass()
    {
        var command = new CreateProductCommand("Laptop Stand", "STD-001", "Aluminum stand", 49.99m, 10);

        var result = await _validator.ValidateAsync(command);

        Assert.True(result.IsValid);
    }

    [Theory]
    [InlineData("", "SKU-1", 10, 5)]
    [InlineData("Valid Name", "", 10, 5)]
    [InlineData("Valid Name", "SKU-1", -1, 5)]
    [InlineData("Valid Name", "SKU-1", 10, -2)]
    public async Task Validate_InvalidCommand_ShouldFail(
        string name,
        string sku,
        decimal price,
        int stock)
    {
        var command = new CreateProductCommand(name, sku, null, price, stock);

        var result = await _validator.ValidateAsync(command);

        Assert.False(result.IsValid);
    }
}

