using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Domain.Common;
using OZen.ModularMonolith.Domain.Entities;

namespace OZen.ModularMonolith.Application.Features.Products;

public sealed record DeleteProductCommand(Guid Id) : ICommand<Result>;

public sealed class DeleteProductCommandHandler(IApplicationDbContext dbContext)
    : ICommandHandler<DeleteProductCommand, Result>
{
    public async Task<Result> HandleAsync(
        DeleteProductCommand command,
        CancellationToken cancellationToken = default)
    {
        var product = await dbContext.Products
            .FirstOrDefaultAsync(p => p.Id == command.Id, cancellationToken);

        if (product is null)
            return Result.Failure(Error.NotFound(nameof(Product), command.Id));

        dbContext.Products.Remove(product);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

