using backend.Data;
using backend.Models;
using backend.Services;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Backend.Tests
{
    public class CardServiceEdgeCasesTests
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
        public async Task DisenchantGold_ReturnsNotEnoughCopies_WhenUserHasZeroCopies()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var rarity = new Rarity { Id = 1, Name = "Common", DisenchantGold = 5, CraftingCost = 10, DisenchantDust = 1 };
            ctx.Rarities.Add(rarity);

            var pack = new CardPack { Name = "pack-c1", NormalizedName = "pack-c1", Price = 0, IsAvailable = true, CardsInside = 1 };
            ctx.CardPacks.Add(pack);
            var card = new Card { Id = 1, Name = "C1", RarityId = rarity.Id, Rarity = rarity, CardPack = pack };
            ctx.Cards.Add(card);

            var user = new User { Id = "u-dg-0", UserName = "u0", Email = "u0@x.com", TotalCoins = 0 };
            ctx.Users.Add(user);

            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res = await svc.DisenchantCardGoldAsync(user.Id, card.Id, 1);

            res.Success.Should().BeFalse();
            res.Message.Should().Contain("Not enough copies to disenchant");
        }

        [Fact]
        public async Task DisenchantGold_DeletesCollection_WhenQuantityBecomesZero_AndCreditsUser()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var rarity = new Rarity { Id = 2, Name = "Rare", DisenchantGold = 7, CraftingCost = 20, DisenchantDust = 3 };
            ctx.Rarities.Add(rarity);

            var pack = new CardPack { Name = "pack-r1", NormalizedName = "pack-r1", Price = 0, IsAvailable = true, CardsInside = 1 };
            ctx.CardPacks.Add(pack);
            var card = new Card { Id = 2, Name = "R1", RarityId = rarity.Id, Rarity = rarity, CardPack = pack };
            ctx.Cards.Add(card);

            var user = new User { Id = "u-dg-1", UserName = "u1", Email = "u1@x.com", TotalCoins = 0 };
            ctx.Users.Add(user);

            var owned = new UserCollections { UserId = user.Id, CardId = card.Id, Quantity = 1 };
            ctx.UserCollections.Add(owned);

            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res = await svc.DisenchantCardGoldAsync(user.Id, card.Id, 1);

            res.Success.Should().BeTrue();
            res.QuantityChange.Should().Be(-1);
            res.Message.Should().Contain("Disenchant successful");

            var dbOwned = await ctx.UserCollections.FirstOrDefaultAsync(uc => uc.UserId == user.Id && uc.CardId == card.Id);
            dbOwned.Should().BeNull();

            var dbUser = await ctx.Users.AsNoTracking().FirstAsync(u => u.Id == user.Id);
            dbUser.TotalCoins.Should().Be(rarity.DisenchantGold);
        }

        [Fact]
        public async Task CraftCardAsync_ReturnsInsufficientPremium_WhenUserHasNotEnough()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var rarity = new Rarity { Id = 3, Name = "Epic", DisenchantGold = 15, CraftingCost = 100, DisenchantDust = 50 };
            ctx.Rarities.Add(rarity);

            var pack = new CardPack { Name = "pack-e1", NormalizedName = "pack-e1", Price = 0, IsAvailable = true, CardsInside = 1 };
            ctx.CardPacks.Add(pack);
            var card = new Card { Id = 3, Name = "E1", RarityId = rarity.Id, Rarity = rarity, CardPack = pack };
            ctx.Cards.Add(card);

            var user = new User { Id = "u-craft-0", UserName = "uc0", Email = "uc0@x.com", PremiumCurrency = 10 };
            ctx.Users.Add(user);

            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res = await svc.CraftCardAsync(user.Id, card.Id, 1);

            res.Success.Should().BeFalse();
            res.Message.Should().Contain("Insufficient premium currency");
        }

        [Fact]
        public async Task CraftCardAsync_AddsToCollection_AndDeductsPremium_WhenEnough()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var rarity = new Rarity { Id = 4, Name = "Legendary", DisenchantGold = 100, CraftingCost = 50, DisenchantDust = 200 };
            ctx.Rarities.Add(rarity);

            var pack = new CardPack { Name = "pack-l1", NormalizedName = "pack-l1", Price = 0, IsAvailable = true, CardsInside = 1 };
            ctx.CardPacks.Add(pack);
            var card = new Card { Id = 4, Name = "L1", RarityId = rarity.Id, Rarity = rarity, CardPack = pack };
            ctx.Cards.Add(card);

            var user = new User { Id = "u-craft-1", UserName = "uc1", Email = "uc1@x.com", PremiumCurrency = 200 };
            ctx.Users.Add(user);

            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res = await svc.CraftCardAsync(user.Id, card.Id, 2);

            res.Success.Should().BeTrue();
            res.QuantityChange.Should().Be(2);
            res.NewBalance.Should().Be(200 - (rarity.CraftingCost * 2));

            var dbOwned = await ctx.UserCollections.FirstOrDefaultAsync(uc => uc.UserId == user.Id && uc.CardId == card.Id);
            dbOwned.Should().NotBeNull();
            dbOwned!.Quantity.Should().Be(2);
        }
    }
}
