using backend.Data;
using backend.Models;
using backend.Services;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;
using Backend.Tests.Factories;

namespace Backend.Tests.Integration
{
    public class CardServiceEdgeCasesTests
    {
        [Fact]
        public async Task DisenchantGold_ReturnsNotEnoughCopies_WhenUserHasZeroCopies()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Common");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-c1"; p.NormalizedName = "pack-c1"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 1; c.Name = "C1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-dg-0"; u.UserName = "u0"; u.Email = "u0@x.com"; u.TotalCoins = 0; });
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
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Rare");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-r1"; p.NormalizedName = "pack-r1"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 2; c.Name = "R1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-dg-1"; u.UserName = "u1"; u.Email = "u1@x.com"; u.TotalCoins = 0; });
            ctx.Users.Add(user);

            var owned = ObjectFactory.CreateUserCollections(user, card, 1);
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
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Epic");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-e1"; p.NormalizedName = "pack-e1"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 3; c.Name = "E1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-craft-0"; u.UserName = "uc0"; u.Email = "uc0@x.com"; u.PremiumCurrency = 10; });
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
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Legendary");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-l1"; p.NormalizedName = "pack-l1"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 4; c.Name = "L1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var initialPremium = rarity.CraftingCost * 2;
            var user = ObjectFactory.CreateUser(u => { u.Id = "u-craft-1"; u.UserName = "uc1"; u.Email = "uc1@x.com"; u.PremiumCurrency = initialPremium; });
            ctx.Users.Add(user);

            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res = await svc.CraftCardAsync(user.Id, card.Id, 2);

            res.Success.Should().BeTrue();
            res.QuantityChange.Should().Be(2);
            res.NewBalance.Should().Be(initialPremium - (rarity.CraftingCost * 2));

            var dbOwned = await ctx.UserCollections.FirstOrDefaultAsync(uc => uc.UserId == user.Id && uc.CardId == card.Id);
            dbOwned.Should().NotBeNull();
            dbOwned!.Quantity.Should().Be(2);
        }

        [Fact]
        public async Task GetCardByIdAsync_ReturnsNull_WhenMissing()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var svc = new CardService(ctx);

            var card = await svc.GetCardByIdAsync(999);
            card.Should().BeNull();
        }

        [Fact]
        public async Task CreateCardAsync_SetsImagePath_WhenCardPackProvided()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Common");
            ctx.Rarities.Add(rarity);
            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-img"; p.NormalizedName = "pack-img"; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var dto = new backend.DTOs.CardCreateDto { Name = "ImgCard", CardPackId = pack.Id, RarityId = rarity.Id };
            var created = await svc.CreateCardAsync(dto);

            created.Should().NotBeNull();
            created.ImagePath.Should().NotBeNullOrWhiteSpace();
            created.ImagePath.Should().Contain("pack-img-");
        }

        [Fact]
        public async Task DisenchantDust_GrantsPremiumAndRemovesCollection_WhenEnough()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Rare");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-d1"; p.NormalizedName = "pack-d1"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 60; c.Name = "D1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-dust-1"; u.PremiumCurrency = 0; });
            ctx.Users.Add(user);

            ctx.UserCollections.Add(ObjectFactory.CreateUserCollections(user, card, 1));
            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res = await svc.DisenchantCardDustAsync(user.Id, card.Id, 1);

            res.Success.Should().BeTrue();
            res.QuantityChange.Should().Be(-1);
            var dbUser = await ctx.Users.AsNoTracking().FirstAsync(u => u.Id == user.Id);
            dbUser.PremiumCurrency.Should().Be(rarity.DisenchantDust);
            var dbOwned = await ctx.UserCollections.FirstOrDefaultAsync(uc => uc.UserId == user.Id && uc.CardId == card.Id);
            dbOwned.Should().BeNull();
        }

        [Fact]
        public async Task CraftCardAsync_DefaultsQuantityToOne_WhenNonPositiveProvided()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Common");
            ctx.Rarities.Add(rarity);
            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-craft"; p.NormalizedName = "pack-craft"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 70; c.Name = "CF1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-craft-def"; u.PremiumCurrency = rarity.CraftingCost; });
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var res0 = await svc.CraftCardAsync(user.Id, card.Id, 0);
            res0.Success.Should().BeTrue();
            res0.QuantityChange.Should().Be(1);

            var res1 = await svc.CraftCardAsync(user.Id, card.Id, -5);
            res1.Success.Should().BeFalse();
        }

        [Fact]
        public async Task DeleteCardAsync_RemovesCardAndReturnsAppropriateBool()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var rarity = ObjectFactory.GetRarity("Common");
            ctx.Rarities.Add(rarity);
            var pack = ObjectFactory.CreateCardPack(p => { p.Id = 80; p.Name = "pack-del"; p.NormalizedName = "pack-del"; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 81; c.Name = "DEL1"; }, pack, rarity);
            ctx.Cards.Add(card);
            await ctx.SaveChangesAsync();

            var svc = new CardService(ctx);
            var ok = await svc.DeleteCardAsync(card.Id);
            ok.Should().BeTrue();

            var second = await svc.DeleteCardAsync(card.Id);
            second.Should().BeFalse();
        }

        [Fact]
        public async Task DisenchantGold_RollsBack_WhenUsersUpdateFails()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Rare");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-rb"; p.NormalizedName = "pack-rb"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 200; c.Name = "RB1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-dg-roll"; u.UserName = "urb"; u.Email = "urb@x.com"; u.TotalCoins = 0; });
            ctx.Users.Add(user);

            ctx.UserCollections.Add(ObjectFactory.CreateUserCollections(user, card, 1));
            await ctx.SaveChangesAsync();

            var triggerSql = $"CREATE TRIGGER fail_update_users BEFORE UPDATE ON AspNetUsers WHEN NEW.Id = '{user.Id}' BEGIN SELECT RAISE(ABORT, 'test-abort'); END;";
            await ctx.Database.ExecuteSqlRawAsync(triggerSql);

            try
            {
                var svc = new CardService(ctx);
                var res = await svc.DisenchantCardGoldAsync(user.Id, card.Id, 1);

                res.Success.Should().BeFalse();
                res.Message.Should().Contain("Server error");

                var dbUser = await ctx.Users.AsNoTracking().FirstAsync(u => u.Id == user.Id);
                dbUser.TotalCoins.Should().Be(0);

                var dbOwned = await ctx.UserCollections.AsNoTracking().FirstAsync(uc => uc.UserId == user.Id && uc.CardId == card.Id);
                dbOwned.Quantity.Should().Be(1);
            }
            finally
            {
                await ctx.Database.ExecuteSqlRawAsync("DROP TRIGGER IF EXISTS fail_update_users;");
            }
        }

        [Fact]
        public async Task DisenchantDust_RollsBack_WhenUsersUpdateFails()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var rarity = ObjectFactory.GetRarity("Rare");
            ctx.Rarities.Add(rarity);

            var pack = ObjectFactory.CreateCardPack(p => { p.Name = "pack-rd"; p.NormalizedName = "pack-rd"; p.Price = 0; p.IsAvailable = true; p.CardsInside = 1; });
            ctx.CardPacks.Add(pack);
            var card = ObjectFactory.CreateCard(c => { c.Id = 201; c.Name = "RD1"; }, pack, rarity);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser(u => { u.Id = "u-dd-roll"; u.UserName = "urd"; u.Email = "urd@x.com"; u.PremiumCurrency = 0; });
            ctx.Users.Add(user);

            ctx.UserCollections.Add(ObjectFactory.CreateUserCollections(user, card, 1));
            await ctx.SaveChangesAsync();

            var triggerSql = $"CREATE TRIGGER fail_update_users BEFORE UPDATE ON AspNetUsers WHEN NEW.Id = '{user.Id}' BEGIN SELECT RAISE(ABORT, 'test-abort'); END;";
            await ctx.Database.ExecuteSqlRawAsync(triggerSql);

            try
            {
                var svc = new CardService(ctx);
                var res = await svc.DisenchantCardDustAsync(user.Id, card.Id, 1);

                res.Success.Should().BeFalse();
                res.Message.Should().Contain("Server error");

                var dbUser = await ctx.Users.AsNoTracking().FirstAsync(u => u.Id == user.Id);
                dbUser.PremiumCurrency.Should().Be(0);

                var dbOwned = await ctx.UserCollections.AsNoTracking().FirstAsync(uc => uc.UserId == user.Id && uc.CardId == card.Id);
                dbOwned.Quantity.Should().Be(1);
            }
            finally
            {
                await ctx.Database.ExecuteSqlRawAsync("DROP TRIGGER IF EXISTS fail_update_users;");
            }
        }
    }
}
