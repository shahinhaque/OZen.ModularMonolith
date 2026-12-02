using Microsoft.EntityFrameworkCore;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Abstractions.Data;
using OZen.ModularMonolith.Application.Common;
using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.Application.Features.Products;

public sealed record GetProductsQuery(
    int PageNumber = 1,
    int PageSize = 10,
    string? Search = null,
    bool? IsActive = null,
    string? SortBy = null,
    bool SortDescending = false) : IQuery<Result<PagedResult<ProductDto>>>;

public sealed class GetProductsQueryHandler(IApplicationDbContext dbContext)
    : IQueryHandler<GetProductsQuery, Result<PagedResult<ProductDto>>>
{
    public async Task<Result<PagedResult<ProductDto>>> HandleAsync(
        GetProductsQuery query,
        CancellationToken cancellationToken = default)
    {
        var pageNumber = Math.Max(1, query.PageNumber);
        var pageSize = Math.Clamp(query.PageSize, 1, 100);

        var productsQuery = dbContext.Products.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLowerInvariant();
            productsQuery = productsQuery.Where(p =>
                p.Name.ToLower().Contains(term) ||
                p.Sku.ToLower().Contains(term));
        }

        if (query.IsActive.HasValue)
            productsQuery = productsQuery.Where(p => p.IsActive == query.IsActive.Value);

        // Note: SQLite does not support ORDER BY on decimal directly in all translations,
        // so casting Price to double for SQLite sorting keeps it portable.
        productsQuery = (query.SortBy?.ToLowerInvariant(), query.SortDescending) switch
        {
            ("price", false) => productsQuery.OrderBy(p => (double)p.Price),
            ("price", true) => productsQuery.OrderByDescending(p => (double)p.Price),
            ("createdat", false) => productsQuery.OrderBy(p => p.CreatedAtUtc),
            ("createdat", true) => productsQuery.OrderByDescending(p => p.CreatedAtUtc),
            (_, true) => productsQuery.OrderByDescending(p => p.Name),
            _ => productsQuery.OrderBy(p => p.Name)
        };

        var totalCount = await productsQuery.CountAsync(cancellationToken);

        var items = await productsQuery
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProductDto(
                p.Id,
                p.Name,
                p.Sku,
                p.Description,
                p.Price,
                p.StockQuantity,
                p.IsActive,
                p.CreatedAtUtc,
                p.LastModifiedAtUtc))
            .ToListAsync(cancellationToken);

        return Result.Success(new PagedResult<ProductDto>(items, pageNumber, pageSize, totalCount));
    }
}

