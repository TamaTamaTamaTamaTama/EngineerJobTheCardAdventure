using backend.Models;
using backend.Services;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Xunit;
using Backend.Tests.Factories;

namespace Backend.Tests.Integration
{
    public class UpgradeServiceTests
    {
        [Fact]
        public async Task PurchaseUpgradeAsync_ReturnsNull_WhenUserOrUpgradeMissing()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var svc = new UpgradeService(ctx);

            var result1 = await svc.PurchaseUpgradeAsync("no-user", 1);
            result1.Should().BeNull();

            
            var user = ObjectFactory.CreateUser(u => { u.Id = "u1"; u.Email = "u@x.com"; u.UserName = "u1"; u.TotalCoins = 100; });
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            var result2 = await svc.PurchaseUpgradeAsync(user.Id, 9999);
            result2.Should().BeNull();
        }

        [Fact]
        public async Task PurchaseUpgradeAsync_ReturnsNull_WhenInsufficientFunds()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => { u.Id = "u2"; u.Email = "a@b.com"; u.UserName = "u2"; u.TotalCoins = 5; });
            ctx.Users.Add(user);

            var upgrade = ObjectFactory.CreateUpgrade(upg => { upg.Id = 1; upg.Name = "Big"; upg.Cost = 100; upg.Impact = 1; upg.Description = "desc"; upg.Update = UpgradeType.Gold; });
            ctx.Upgrades.Add(upgrade);
            await ctx.SaveChangesAsync();

            var svc = new UpgradeService(ctx);
            var result = await svc.PurchaseUpgradeAsync(user.Id, upgrade.Id);
            result.Should().BeNull();
        }

        [Fact]
        public async Task PurchaseUpgradeAsync_ReturnsAlreadyOwned_WhenOwned()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => { u.Id = "u3"; u.Email = "a@b.com"; u.UserName = "u3"; u.TotalCoins = 1000; });
            ctx.Users.Add(user);

            var upgrade = ObjectFactory.CreateUpgrade(upg => { upg.Id = 2; upg.Name = "OwnedUpgrade"; upg.Cost = 10; upg.Impact = 2; upg.Description = "desc"; upg.Update = UpgradeType.Gold; });
            ctx.Upgrades.Add(upgrade);

            var owned = ObjectFactory.CreateUserUpgrade(user, upgrade, true);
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
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => { u.Id = "u4"; u.Email = "x@x.com"; u.UserName = "u4"; u.TotalCoins = 500; u.GoldPerClick = 1; });
            ctx.Users.Add(user);

            var upgrade = ObjectFactory.CreateUpgrade(upg => { upg.Id = 3; upg.Name = "GoldUp"; upg.Cost = 100; upg.Impact = 5; upg.Description = "desc"; upg.Update = UpgradeType.Gold; });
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
