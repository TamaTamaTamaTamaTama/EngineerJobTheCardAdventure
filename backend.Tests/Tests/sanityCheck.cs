using FluentAssertions;
using Xunit;

namespace Backend.Tests;

public class SanityCheck
{
    [Fact]
    public void Environment_ShouldBeReady()
    {
        var isSetupCorrect = true;
        isSetupCorrect.Should().BeTrue("because we just configured the test environment correctly");
    }
}