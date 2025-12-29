using backend.Data;
using backend.Services;
using Backend.Tests.Factories;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Backend.Tests.Integration
{
    public class InventoryServiceTests
    {
        [Fact]
        public async Task PurchaseCardPackAsync_ReturnsNull_WhenQuantityInvalidOrUserMissing()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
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
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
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
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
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

        [Fact]
        public async Task AddCardPackToUserAsync_ReturnsNull_WhenUserOrPackMissing()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var svc = new InventoryService(ctx);

            var resNullUser = await svc.AddCardPackToUserAsync("no-user", 1, 1);
            resNullUser.Should().BeNull();

            var user = ObjectFactory.CreateUser(u => u.Id = "u-add");
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            var resNullPack = await svc.AddCardPackToUserAsync(user.Id, 999, 1);
            resNullPack.Should().BeNull();
        }

        [Fact]
        public async Task AddCardPackToUserAsync_IncrementsQuantity_WhenExisting()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => u.Id = "u-exist");
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 10; p.IsAvailable = true; });
            ctx.Users.Add(user);
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var first = await svc.AddCardPackToUserAsync(user.Id, pack.Id, 1);
            first.Should().NotBeNull();
            first!.Quantity.Should().Be(1);

            var second = await svc.AddCardPackToUserAsync(user.Id, pack.Id, 2);
            second.Should().NotBeNull();
            second!.Quantity.Should().Be(3);
        }

        [Fact]
        public async Task RemoveCardPackFromUserAsync_ReturnsFalse_WhenNotEnoughQuantity()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => u.Id = "u-rem");
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 11; p.IsAvailable = true; });
            ctx.Users.Add(user);
            ctx.CardPacks.Add(pack);
            ctx.UserInventories.Add(new backend.Models.UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 1 });
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var ok = await svc.RemoveCardPackFromUserAsync(user.Id, pack.Id, 2);
            ok.Should().BeFalse();
        }

        [Fact]
        public async Task RemoveCardPackFromUserAsync_RemovesItem_WhenQuantityBecomesZero()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => u.Id = "u-rem2");
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 12; p.IsAvailable = true; });
            ctx.Users.Add(user);
            ctx.CardPacks.Add(pack);
            ctx.UserInventories.Add(new backend.Models.UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 1 });
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var ok = await svc.RemoveCardPackFromUserAsync(user.Id, pack.Id, 1);
            ok.Should().BeTrue();

            var qty = await svc.GetCardPackQuantityAsync(user.Id, pack.Id);
            qty.Should().Be(0);
        }

        [Fact]
        public async Task GetUserInventoryAsync_ExcludesZeroQuantity()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => u.Id = "u-inv");
            var pack1 = ObjectFactory.CreateCardPack(p => { p.Id = 20; p.IsAvailable = true; });
            var pack2 = ObjectFactory.CreateCardPack(p => { p.Id = 21; p.IsAvailable = true; });
            ctx.Users.Add(user);
            ctx.CardPacks.AddRange(pack1, pack2);
            ctx.UserInventories.Add(new backend.Models.UserInventory { UserId = user.Id, CardPackId = pack1.Id, Quantity = 0 });
            ctx.UserInventories.Add(new backend.Models.UserInventory { UserId = user.Id, CardPackId = pack2.Id, Quantity = 2 });
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var list = await svc.GetUserInventoryAsync(user.Id);
            list.Should().HaveCount(1);
            list[0].CardPackId.Should().Be(pack2.Id);
        }

        [Fact]
        public async Task AddRandomCardPackAsync_ReturnsFailure_WhenNoAvailablePacks()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => u.Id = "u-rand");
            ctx.Users.Add(user);
            var svc = new InventoryService(ctx);
            var res = await svc.AddRandomCardPackAsync(user.Id);
            res.isSuccess.Should().BeFalse();
            res.AwardedPack.Should().BeNull();
        }

        [Fact]
        public async Task GetCardPackQuantityAsync_ReturnsZero_WhenNoItem()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var user = ObjectFactory.CreateUser(u => u.Id = "u-qty");
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            var svc = new InventoryService(ctx);
            var qty = await svc.GetCardPackQuantityAsync(user.Id, 999);
            qty.Should().Be(0);
        }
    }
}
