using OZen.ModularMonolith.Domain.Common;

namespace OZen.ModularMonolith.UnitTests;

public sealed class ResultTests
{
    [Fact]
    public void Success_WithValue_ShouldExposeValue()
    {
        var result = Result.Success(42);

        Assert.True(result.IsSuccess);
        Assert.False(result.IsFailure);
        Assert.Equal(42, result.Value);
    }

    [Fact]
    public void Failure_AccessingValue_ShouldThrow()
    {
        var result = Result.Failure<int>(Error.NotFound("Product", 1));

        Assert.True(result.IsFailure);
        Assert.Throws<InvalidOperationException>(() => result.Value);
    }
}

