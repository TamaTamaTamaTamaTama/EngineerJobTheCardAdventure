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
                p.PityTimerThresholdExalted = 500; 
                p.PityTimerThresholdLegendary = 20; 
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

            var pity = ObjectFactory.CreatePityTimer(user, pack, exaltedCounter: 500, legendaryCounter: 20);
            ctx.PityTimers.Add(pity);
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);

            result.ObtainedCards.First().RarityId.Should().Be(exalted.Id);

            var dbPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
            dbPity.ExaltedCounter.Should().Be(0);
            dbPity.LegendaryCounter.Should().Be(21);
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

        [Fact]
        public async Task OpenPack_ShouldThrowException_WhenProbabilitySumIsNot100()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var service = new CardPackService(ctx);
            
            var pack = ObjectFactory.CreateCardPack();
            ctx.CardPacks.Add(pack);
            
            var commonRarity = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.Add(commonRarity);
            ctx.Tribes.Add(tribe);
    
            var card = ObjectFactory.CreateCard(pack: pack, specificRarity: commonRarity, specificTribe: tribe);
            ctx.Cards.Add(card);
            
            var badProbs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 50); 
            ctx.PackRarityProbabilities.Add(badProbs);
            
            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
            await ctx.SaveChangesAsync();

            Func<Task> act = async () => await service.OpenPackAsync(user.Id, pack.Id);

            await act.Should().ThrowAsync<Exception>()
                .WithMessage("*It must be exactly 100%*");
        }

        [Fact]
        public async Task OpenPack_ShouldResetPityCounter_WhenRarityIsWon()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var service = new CardPackService(ctx);

            var pack = ObjectFactory.CreateCardPack(p => { 
                p.CardsInside = 1; 
                p.PityTimerThresholdLegendary = 10; 
            });
            ctx.CardPacks.Add(pack);

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, legendaryPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var common = ObjectFactory.GetRarity("Common");
            var legendary = ObjectFactory.GetRarity("Legendary");
            ctx.Rarities.AddRange(common, legendary);

            var card = ObjectFactory.CreateCard(pack: pack, specificRarity: legendary);
            ctx.Cards.Add(card);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            
            var pity = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 10);
            ctx.PityTimers.Add(pity);
            
            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
            await ctx.SaveChangesAsync();

            var result = await service.OpenPackAsync(user.Id, pack.Id);

            var updatedPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id);
            updatedPity.LegendaryCounter.Should().Be(0);
        }

        [Fact]
        public async Task OpenPack_ShouldIncreaseAllCounters_WhenOnlyCommonDropped()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var service = new CardPackService(ctx);

            var pack = ObjectFactory.CreateCardPack(p => p.CardsInside = 1);
            ctx.CardPacks.Add(pack);

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var common = ObjectFactory.GetRarity("Common");
            ctx.Rarities.Add(common);
            ctx.Cards.Add(ObjectFactory.CreateCard(pack: pack, specificRarity: common));

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            var pity = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 5, epicCounter: 2);
            ctx.PityTimers.Add(pity);
            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
            await ctx.SaveChangesAsync();

            await service.OpenPackAsync(user.Id, pack.Id);

            var updatedPity = await ctx.PityTimers.FirstAsync();
            updatedPity.LegendaryCounter.Should().Be(6); 
            updatedPity.EpicCounter.Should().Be(3);      
            updatedPity.CommonCounter.Should().Be(0);    
        }

        [Fact]
        public async Task OpenPack_ShouldNotTriggerDoublePity_InOnePack()
        {
            await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
            var service = new CardPackService(ctx);

            var common = ObjectFactory.GetRarity("Common");
            var legendary = ObjectFactory.GetRarity("Legendary");
            var tribe = ObjectFactory.GetTribe("Mortal");

            ctx.Rarities.AddRange(common, legendary);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { 
                p.CardsInside = 2; 
                p.PityTimerThresholdLegendary = 10; 
                p.IsAvailable = true;
            });
            ctx.CardPacks.Add(pack);

            ctx.Cards.Add(ObjectFactory.CreateCard(c => { c.Name = "C1"; c.RarityId = common.Id; }, pack, common, tribe));
            ctx.Cards.Add(ObjectFactory.CreateCard(c => { c.Name = "C2"; c.RarityId = common.Id; }, pack, common, tribe));
            ctx.Cards.Add(ObjectFactory.CreateCard(c => { c.Name = "L1"; c.RarityId = legendary.Id; }, pack, legendary, tribe));

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            
            var pity = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 10);
            ctx.PityTimers.Add(pity);
            ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
            
            await ctx.SaveChangesAsync();

            var result = await service.OpenPackAsync(user.Id, pack.Id);

            result.ObtainedCards.Count(c => c.RarityId == legendary.Id).Should().Be(1);
            
            var dbPity = await ctx.PityTimers.AsNoTracking().FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
            dbPity.LegendaryCounter.Should().Be(0);
        }
    }
}
