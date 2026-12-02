using FluentValidation;
using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Features.Products;

public sealed record UpdateProductCommand(
    Guid Id,
    string Name,
    string Sku,
    string? Description,
    decimal Price,
    int StockQuantity,
    bool IsActive) : ICommand<Result<ProductDto>>;

public sealed class UpdateProductCommandValidator : AbstractValidator<UpdateProductCommand>
{
    public UpdateProductCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Sku).NotEmpty().MaximumLength(64);
        RuleFor(x => x.Description).MaximumLength(2000);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0);
        RuleFor(x => x.StockQuantity).GreaterThanOrEqualTo(0);
    }
}

public sealed class UpdateProductCommandHandler(IApplicationDbContext dbContext)
    : ICommandHandler<UpdateProductCommand, Result<ProductDto>>
{
    public async Task<Result<ProductDto>> HandleAsync(
        UpdateProductCommand command,
        CancellationToken cancellationToken = default)
    {
        var product = await dbContext.Products
            .FirstOrDefaultAsync(p => p.Id == command.Id, cancellationToken);

        if (product is null)
            return Result.Failure<ProductDto>(Error.NotFound(nameof(Product), command.Id));

        var normalizedSku = command.Sku.Trim().ToUpperInvariant();
        var duplicateSku = await dbContext.Products
            .AnyAsync(p => p.Sku == normalizedSku && p.Id != command.Id, cancellationToken);

        if (duplicateSku)
            return Result.Failure<ProductDto>(Error.Conflict($"A product with SKU '{normalizedSku}' already exists."));

        product.UpdateDetails(
            command.Name,
            command.Sku,
            command.Description,
            command.Price,
            command.StockQuantity);

        if (command.IsActive)
            product.Activate();
        else
            product.Deactivate();

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(product.ToDto());
    }
}

