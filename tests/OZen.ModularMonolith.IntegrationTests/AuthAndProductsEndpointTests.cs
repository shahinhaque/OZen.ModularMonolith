using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using OZen.ModularMonolith.Application.Common;
using OZen.ModularMonolith.Application.Features.Auth;
using OZen.ModularMonolith.Application.Features.Products;

namespace OZen.ModularMonolith.IntegrationTests;

public sealed class ApiWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly string _dbPath = Path.Combine(Path.GetTempPath(), $"ozen_test_{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:DefaultConnection"] = $"Data Source={_dbPath}"
            });
        });
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        if (File.Exists(_dbPath))
        {
            try { File.Delete(_dbPath); } catch { /* ignore file lock on Windows */ }
        }
    }
}

public sealed class AuthAndProductsEndpointTests(ApiWebApplicationFactory factory)
    : IClassFixture<ApiWebApplicationFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task HealthCheck_ShouldReturnOk()
    {
        var response = await _client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetProducts_ShouldReturnSeededProducts()
    {
        var response = await _client.GetAsync("/api/v1/products");
        response.EnsureSuccessStatusCode();

        var paged = await response.Content.ReadFromJsonAsync<PagedResult<ProductDto>>();
        Assert.NotNull(paged);
        Assert.True(paged.TotalCount >= 3);
    }

    [Fact]
    public async Task CreateProduct_Unauthenticated_ShouldReturnUnauthorized()
    {
        var command = new CreateProductCommand("Test", "TST-001", null, 10m, 5);
        var response = await _client.PostAsJsonAsync("/api/v1/products", command);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task RegisterUser_ThenCreateProduct_ShouldReturnForbidden()
    {
        var registerCmd = new RegisterCommand($"user_{Guid.NewGuid():N}@ozen.local", "User@1234", "Standard User");
        var regResponse = await _client.PostAsJsonAsync("/api/v1/auth/register", registerCmd);
        regResponse.EnsureSuccessStatusCode();

        var auth = await regResponse.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(auth);

        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/products");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);
        request.Content = JsonContent.Create(new CreateProductCommand("Blocked", "BLK-001", null, 10m, 5));

        var response = await _client.SendAsync(request);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task AdminLogin_CreateProduct_AndRefreshToken_ShouldSucceed()
    {
        var loginResponse = await _client.PostAsJsonAsync(
            "/api/v1/auth/login",
            new LoginCommand("admin@ozen.local", "Admin@1234"));
        loginResponse.EnsureSuccessStatusCode();

        var auth = await loginResponse.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(auth);

        var sku = $"SKU-{Guid.NewGuid():N}"[..12];
        using var createReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/products");
        createReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);
        createReq.Content = JsonContent.Create(new CreateProductCommand("Integration Keyboard", sku, "Test", 99m, 12));

        var createRes = await _client.SendAsync(createReq);
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);

        var refreshRes = await _client.PostAsJsonAsync(
            "/api/v1/auth/refresh",
            new RefreshTokenCommand(auth.RefreshToken));
        refreshRes.EnsureSuccessStatusCode();

        var refreshedAuth = await refreshRes.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(refreshedAuth);
        Assert.NotEqual(auth.RefreshToken, refreshedAuth.RefreshToken);
    }
}

