using System.Reflection;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using OZen.ModularMonolith.Application.Abstractions.CQRS;
using OZen.ModularMonolith.Application.Behaviors;

namespace OZen.ModularMonolith.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddScoped<IDispatcher, Dispatcher>();

        // Register all ICommandHandler<,> and IQueryHandler<,> implementations via reflection
        RegisterHandlers(services, assembly, typeof(ICommandHandler<,>));
        RegisterHandlers(services, assembly, typeof(IQueryHandler<,>));

        // Pipeline behaviors execute in registration order (outermost -> innermost)
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        services.AddValidatorsFromAssembly(assembly);

        return services;
    }

    private static void RegisterHandlers(
        IServiceCollection services,
        Assembly assembly,
        Type handlerInterfaceType)
    {
        var implementations = assembly.GetTypes()
            .Where(t => t is { IsAbstract: false, IsInterface: false })
            .SelectMany(t => t.GetInterfaces()
                .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == handlerInterfaceType)
                .Select(i => new { Service = i, Implementation = t }));

        foreach (var item in implementations)
        {
            services.AddScoped(item.Service, item.Implementation);
        }
    }
}

