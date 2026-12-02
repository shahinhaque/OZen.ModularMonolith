using System.Collections.Concurrent;
using Microsoft.Extensions.DependencyInjection;

namespace OZen.ModularMonolith.Application.Abstractions.CQRS;

/// <summary>
/// Lightweight, zero-dependency CQRS dispatcher that resolves handlers and pipeline behaviors from DI.
/// </summary>
public sealed class Dispatcher(IServiceProvider serviceProvider) : IDispatcher
{
    private static readonly ConcurrentDictionary<Type, Func<IServiceProvider, object, CancellationToken, Task<object?>>> HandlerCache = new();

    public async Task<TResponse> SendAsync<TResponse>(
        ICommand<TResponse> command,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);
        return await ExecuteAsync<TResponse>(command, isCommand: true, cancellationToken);
    }

    public async Task<TResponse> QueryAsync<TResponse>(
        IQuery<TResponse> query,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);
        return await ExecuteAsync<TResponse>(query, isCommand: false, cancellationToken);
    }

    private async Task<TResponse> ExecuteAsync<TResponse>(
        IRequest<TResponse> request,
        bool isCommand,
        CancellationToken cancellationToken)
    {
        var requestType = request.GetType();
        var executor = HandlerCache.GetOrAdd(requestType, type =>
        {
            var method = typeof(Dispatcher)
                .GetMethod(nameof(ExecuteTypedAsync), System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!
                .MakeGenericMethod(type, typeof(TResponse));

            return (sp, req, ct) => (Task<object?>)method.Invoke(null, [sp, req, isCommand, ct])!;
        });

        var result = await executor(serviceProvider, request, cancellationToken);
        return (TResponse)result!;
    }

    private static async Task<object?> ExecuteTypedAsync<TRequest, TResponse>(
        IServiceProvider sp,
        TRequest request,
        bool isCommand,
        CancellationToken cancellationToken)
        where TRequest : IRequest<TResponse>
    {
        RequestHandlerDelegate<TResponse> handlerDelegate;

        if (isCommand)
        {
            var handlerType = typeof(ICommandHandler<,>).MakeGenericType(typeof(TRequest), typeof(TResponse));
            dynamic handler = sp.GetRequiredService(handlerType);
            handlerDelegate = () => handler.HandleAsync((dynamic)request, cancellationToken);
        }
        else
        {
            var handlerType = typeof(IQueryHandler<,>).MakeGenericType(typeof(TRequest), typeof(TResponse));
            dynamic handler = sp.GetRequiredService(handlerType);
            handlerDelegate = () => handler.HandleAsync((dynamic)request, cancellationToken);
        }

        var behaviors = sp.GetServices<IPipelineBehavior<TRequest, TResponse>>().Reverse();
        foreach (var behavior in behaviors)
        {
            var next = handlerDelegate;
            handlerDelegate = () => behavior.HandleAsync(request, next, cancellationToken);
        }

        return await handlerDelegate();
    }
}

