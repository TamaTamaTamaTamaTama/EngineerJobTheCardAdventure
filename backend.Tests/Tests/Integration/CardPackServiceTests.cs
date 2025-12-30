using backend.Data;
using backend.Models;
using backend.Services;
using Backend.Tests.Factories;
using Microsoft.EntityFrameworkCore;
using Xunit;
using FluentAssertions;

namespace Backend.Tests.Integration
{
    public class CardPackServiceTests
    {
        [Fact]
        public async Task OpenPack_ReturnsCommon_WhenProbabilitiesAreSetToCommon()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.Add(common);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var commonCard = ObjectFactory.CreateCard(c => c.Name = "Common One", pack, common, tribe);
            ctx.Cards.Add(commonCard);

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);

            result.ObtainedCards.Should().Contain(c => c.RarityId == common.Id);
        }

        [Fact]
        public async Task UpsertPackProbabilities_CreatesAndUpdates()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var pack = ObjectFactory.CreateCardPack();
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);

            var newProbs = new PackRarityProbabilities
            {
                CommonPercentage = 30,
                RarePercentage = 40,
                EpicPercentage = 20,
                LegendaryPercentage = 10,
                ExaltedPercentage = 0
            };

            var created = await service.UpsertPackProbabilitiesAsync(pack.Id, newProbs);
            created.Should().NotBeNull();
            created.CommonPercentage.Should().Be(30);

            newProbs.CommonPercentage = 50;
            newProbs.RarePercentage = 20; 
            var updated = await service.UpsertPackProbabilitiesAsync(pack.Id, newProbs);
            updated.Should().NotBeNull();
            updated.CommonPercentage.Should().Be(50);
        }

        [Fact]
        public async Task GetCardPoolForPack_ReturnsSeededCards()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.Add(common);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack();
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var cards = ObjectFactory.CreateCardsForPack(pack, 3);
            ctx.Cards.AddRange(cards);
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var pool = await service.GetCardPoolForPackAsync(pack.Id);
            pool.Should().HaveCount(3);
            pool.All(c => c.CardPackId == pack.Id).Should().BeTrue();
        }

        [Fact]
        public async Task OpenPack_PityPriority_ExaltedBeforeLegendary()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var exalted = ObjectFactory.GetRarity("Exalted");
            var legendary = ObjectFactory.GetRarity("Legendary");
            var common = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.AddRange(exalted, legendary, common);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { 
                p.CardsInside = 1; 
                p.IsAvailable = true; 
                p.PityTimerThresholdExalted = 1; 
                p.PityTimerThresholdLegendary = 2; 
            });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            ctx.Cards.Add(ObjectFactory.CreateCard(c => c.Name = "Exalted One", pack, exalted, tribe));
            ctx.Cards.Add(ObjectFactory.CreateCard(c => c.Name = "Legendary One", pack, legendary, tribe));
            ctx.Cards.Add(ObjectFactory.CreateCard(c => c.Name = "Common One", pack, common, tribe));

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));

            var pity = ObjectFactory.CreatePityTimer(user, pack, exaltedCounter: 1, legendaryCounter: 2);
            ctx.PityTimers.Add(pity);
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);

            result.ObtainedCards.First().RarityId.Should().Be(exalted.Id);

            var dbPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
            dbPity.ExaltedCounter.Should().Be(0);
            dbPity.LegendaryCounter.Should().Be(3);
        }

        [Fact]
        public async Task OpenPack_DecrementsInventoryQuantity()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.Add(common);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            ctx.Cards.Add(ObjectFactory.CreateCard(c => c.Name = "Common A", pack, common, tribe));

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 2));
            ctx.PityTimers.Add(ObjectFactory.CreatePityTimer(user, pack));
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);

            result.RemainingPacks.Should().Be(1);
            var dbInv = await ctx.UserInventories.FirstAsync(i => i.UserId == user.Id && i.CardPackId == pack.Id);
            dbInv.Quantity.Should().Be(1);
        }

        [Fact]
        public async Task OpenPack_Throws_WhenNoInventory()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);

            Func<Task> act = async () => await service.OpenPackAsync(user.Id, pack.Id);
            await act.Should().ThrowAsync<Exception>().WithMessage("*Not enough packs to open*");
        }
    }
}
