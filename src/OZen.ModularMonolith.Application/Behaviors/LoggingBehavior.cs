using System.Diagnostics;
using Microsoft.Extensions.Logging;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.Application.Behaviors;

/// <summary>
/// Logs every CQRS command/query execution, duration, and failure outcome.
/// </summary>
public sealed class LoggingBehavior<TRequest, TResponse>(
    ILogger<LoggingBehavior<TRequest, TResponse>> logger)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    public async Task<TResponse> HandleAsync(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken = default)
    {
        var requestName = typeof(TRequest).Name;
        var stopwatch = Stopwatch.StartNew();

        logger.LogInformation("Handling {RequestName}", requestName);

        var response = await next();

        stopwatch.Stop();

        if (response is Result { IsFailure: true } result)
        {
            logger.LogWarning(
                "Handled {RequestName} with failure {ErrorCode}: {ErrorMessage} in {ElapsedMs}ms",
                requestName,
                result.Error.Code,
                result.Error.Message,
                stopwatch.ElapsedMilliseconds);
        }
        else
        {
            logger.LogInformation(
                "Handled {RequestName} in {ElapsedMs}ms",
                requestName,
                stopwatch.ElapsedMilliseconds);
        }

        return response;
    }
}

