using backend.Data;
using backend.Services;
using backend.Tests.Factories;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Backend.Tests
{
    public class InventoryServiceTests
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
        public async Task PurchaseCardPackAsync_ReturnsNull_WhenQuantityInvalidOrUserMissing()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var svc = new InventoryService(ctx);

            var res0 = await svc.PurchaseCardPackAsync("u-none", 1, 0);
            res0.Should().BeNull();

    
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 1; p.IsAvailable = true; p.Price = 10; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var res1 = await svc.PurchaseCardPackAsync("no-user", pack.Id, 1);
            res1.Should().BeNull();
        }

        [Fact]
        public async Task PurchaseCardPackAsync_ReturnsNull_WhenInsufficientFunds()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => { u.Id = "u1"; u.TotalCoins = 5; });
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 2; p.Price = 50; p.IsAvailable = true; });
            ctx.Users.Add(user);
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var res = await svc.PurchaseCardPackAsync(user.Id, pack.Id, 1);
            res.Should().BeNull();
        }

        [Fact]
        public async Task PurchaseCardPackAsync_Succeeds_UpdatesInventoryAndCoins()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => { u.Id = "u2"; u.TotalCoins = 200; });
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 3; p.Price = 50; p.IsAvailable = true; });
            ctx.Users.Add(user);
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var res = await svc.PurchaseCardPackAsync(user.Id, pack.Id, 2);

            res.Should().NotBeNull();
            res!.NewCoinBalance.Should().Be(100); 
            res.Inventory.Should().NotBeNull();
            res.Inventory!.Quantity.Should().Be(2);

           
            var dbInv = await ctx.UserInventories.FirstOrDefaultAsync(i => i.UserId == user.Id && i.CardPackId == pack.Id);
            dbInv.Should().NotBeNull();
            dbInv!.Quantity.Should().Be(2);
        }
    }
}
