using backend.Data;
using backend.Models;
using backend.Services;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Backend.Tests
{
    public class UpgradeServiceTests
    {
        private static async Task<AppDbContext> CreateSqliteContextAsync()
        {
            var connection = new SqliteConnection("DataSource=:memory:");
            await connection.OpenAsync();
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseSqlite(connection)
                .Options;
            var ctx = new AppDbContext(options);
            await ctx.Database.EnsureCreatedAsync();
            return ctx;
        }

        [Fact]
        public async Task PurchaseUpgradeAsync_ReturnsNull_WhenUserOrUpgradeMissing()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var svc = new UpgradeService(ctx);

            var result1 = await svc.PurchaseUpgradeAsync("no-user", 1);
            result1.Should().BeNull();

         
            var user = new User { Id = "u1", Email = "u@x.com", UserName = "u1", TotalCoins = 100 };
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            var result2 = await svc.PurchaseUpgradeAsync(user.Id, 9999);
            result2.Should().BeNull();
        }

        [Fact]
        public async Task PurchaseUpgradeAsync_ReturnsNull_WhenInsufficientFunds()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var user = new User { Id = "u2", Email = "a@b.com", UserName = "u2", TotalCoins = 5 };
            ctx.Users.Add(user);

            var upgrade = new Upgrades { Id = 1, Name = "Big", Cost = 100, Impact = 1, Description = "desc", Update = UpgradeType.Gold };
            ctx.Upgrades.Add(upgrade);
            await ctx.SaveChangesAsync();

            var svc = new UpgradeService(ctx);
            var result = await svc.PurchaseUpgradeAsync(user.Id, upgrade.Id);
            result.Should().BeNull();
        }

        [Fact]
        public async Task PurchaseUpgradeAsync_ReturnsAlreadyOwned_WhenOwned()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var user = new User { Id = "u3", Email = "a@b.com", UserName = "u3", TotalCoins = 1000 };
            ctx.Users.Add(user);

            var upgrade = new Upgrades { Id = 2, Name = "OwnedUpgrade", Cost = 10, Impact = 2, Description = "desc", Update = UpgradeType.Gold };
            ctx.Upgrades.Add(upgrade);

            var owned = new UserUpgrades { UserId = user.Id, UpgradeId = upgrade.Id, IsOwned = true };
            ctx.UserUpgrades.Add(owned);

            await ctx.SaveChangesAsync();

            var svc = new UpgradeService(ctx);
            var result = await svc.PurchaseUpgradeAsync(user.Id, upgrade.Id);

            result.Should().NotBeNull();
            result!.Owned.Should().BeTrue();
            result.Message.Should().Contain("Already owned");
        }

        [Fact]
        public async Task PurchaseUpgradeAsync_SucceedsAndAppliesGoldUpgrade()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var user = new User { Id = "u4", Email = "x@x.com", UserName = "u4", TotalCoins = 500, GoldPerClick = 1 };
            ctx.Users.Add(user);

            var upgrade = new Upgrades { Id = 3, Name = "GoldUp", Cost = 100, Impact = 5, Description = "desc", Update = UpgradeType.Gold };
            ctx.Upgrades.Add(upgrade);

            await ctx.SaveChangesAsync();

            var svc = new UpgradeService(ctx);
            var result = await svc.PurchaseUpgradeAsync(user.Id, upgrade.Id);

            result.Should().NotBeNull();
            result!.Owned.Should().BeTrue();
            result.NewCoinBalance.Should().Be(400);
            result.NewGoldPerClick.Should().Be(6); 

   
            var dbOwned = await ctx.UserUpgrades.FirstOrDefaultAsync(u => u.UserId == user.Id && u.UpgradeId == upgrade.Id);
            dbOwned.Should().NotBeNull();
            dbOwned!.IsOwned.Should().BeTrue();
        }
    }
}
