using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Services;
using backend.Interfaces;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace Backend.Tests
{
    public class StatServiceEdgeTests
    {
        private readonly Mock<IInventoryService> _mockInventory;

        public StatServiceEdgeTests()
        {
            _mockInventory = new Mock<IInventoryService>();
        }

        private async Task<AppDbContext> CreateContext()
        {
            var connection = new SqliteConnection("DataSource=:memory:");
            await connection.OpenAsync();
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseSqlite(connection)
                .Options;

            var context = new AppDbContext(options);
            await context.Database.EnsureCreatedAsync();
            return context;
        }

        [Fact]
        public async Task CommitOverlay_RollsBackEverything_WhenInventoryServiceFails()
        {
            await using var context = await CreateContext();
            var userId = "rollback-user";
            
            context.Users.Add(new User { Id = userId, TotalCoins = 0, CurrentProgressOnRandomPack = 99 });
            await context.SaveChangesAsync();

            _mockInventory.Setup(x => x.AddRandomCardPackAsync(userId))
                .ReturnsAsync(new AddRandomPackResponseDTO { isSuccess = false });

            var service = new StatService(context, _mockInventory.Object);

            var dto = new OverlayCommitDto
            {
                PendingCoins = 1000, 
                PendingProgress = 1 
            };

            var result = await service.CommitOverlayAsync(userId, dto);

            result.Should().BeNull();

            var dbUser = await context.Users.AsNoTracking().FirstAsync(u => u.Id == userId);
            
            dbUser.TotalCoins.Should().Be(0);
            dbUser.CurrentProgressOnRandomPack.Should().Be(99);
        }

        [Fact]
        public async Task CommitOverlay_ResetsToZero_NotOverflow_WhenProgressExceeds100()
        {
            await using var context = await CreateContext();
            var userId = "overflow-user";
            context.Users.Add(new User { Id = userId, CurrentProgressOnRandomPack = 90 });
            await context.SaveChangesAsync();

            _mockInventory.Setup(x => x.AddRandomCardPackAsync(It.IsAny<string>()))
                .ReturnsAsync(new AddRandomPackResponseDTO { isSuccess = true });

            var service = new StatService(context, _mockInventory.Object);

            var dto = new OverlayCommitDto { PendingProgress = 50 };

            var result = await service.CommitOverlayAsync(userId, dto);

            result.Should().NotBeNull();
            
            result.CurrentProgress.Should().Be(0);
            
            var dbUser = await context.Users.FirstAsync(u => u.Id == userId);
            dbUser.CurrentProgressOnRandomPack.Should().Be(0);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-5)]
        public void ValidateEarnedAmount_HandlesZeroOrNegativeGoldPerClick_WithoutCrashing(long badGoldPerClick)
        {
            var amount = 100;
            var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            var earnedSince = DateTimeOffset.UtcNow.AddSeconds(-10).ToUnixTimeMilliseconds(); 

            var func = () => StatService.ValidateEarnedAmount(amount, earnedSince, null, badGoldPerClick);

            func.Should().NotThrow<DivideByZeroException>();
            
            var result = func();
            result.IsValid.Should().BeTrue(); 
        }

        [Fact]
        public void ValidateEarnedAmount_ReturnsInvalid_WhenTimestampIsInTheFuture()
        {
            var amount = 10;
            var futureTime = DateTimeOffset.UtcNow.AddMinutes(5).ToUnixTimeMilliseconds();

            var result = StatService.ValidateEarnedAmount(amount, futureTime, null, 1);

            result.IsValid.Should().BeFalse();
            result.Reason.Should().Contain("Invalid timestamp");
        }
    }
}