using FluentValidation;
using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Features.Products;

public sealed record CreateProductCommand(
    string Name,
    string Sku,
    string? Description,
    decimal Price,
    int StockQuantity) : ICommand<Result<ProductDto>>;

public sealed class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Sku).NotEmpty().MaximumLength(64);
        RuleFor(x => x.Description).MaximumLength(2000);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0);
        RuleFor(x => x.StockQuantity).GreaterThanOrEqualTo(0);
    }
}

public sealed class CreateProductCommandHandler(IApplicationDbContext dbContext)
    : ICommandHandler<CreateProductCommand, Result<ProductDto>>
{
    public async Task<Result<ProductDto>> HandleAsync(
        CreateProductCommand command,
        CancellationToken cancellationToken = default)
    {
        var normalizedSku = command.Sku.Trim().ToUpperInvariant();
        var skuExists = await dbContext.Products
            .AnyAsync(p => p.Sku == normalizedSku, cancellationToken);

        if (skuExists)
            return Result.Failure<ProductDto>(Error.Conflict($"A product with SKU '{normalizedSku}' already exists."));

        var product = new Product(
            command.Name,
            command.Sku,
            command.Description,
            command.Price,
            command.StockQuantity);

        dbContext.Products.Add(product);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(product.ToDto());
    }
}

