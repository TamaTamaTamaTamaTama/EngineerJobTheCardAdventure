using backend.Services;
using Backend.Tests.Factories;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Backend.Tests.Unit
{
    public class CardPackServiceUnitTests
    {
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
            
            var pity = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 9);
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
    var rare = ObjectFactory.GetRarity("Rare");
    var epic = ObjectFactory.GetRarity("Epic");
    var legendary = ObjectFactory.GetRarity("Legendary");
    var exalted = ObjectFactory.GetRarity("Exalted");
    var tribe = ObjectFactory.GetTribe("Vampire");

    ctx.Rarities.AddRange(common, rare, epic, legendary, exalted);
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
    
    var pity = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 9);
    ctx.PityTimers.Add(pity);
    ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
    
    await ctx.SaveChangesAsync();

    var result = await service.OpenPackAsync(user.Id, pack.Id);

    result.ObtainedCards.Count(c => c.RarityId == legendary.Id).Should().Be(1);
    
    var dbPity = await ctx.PityTimers.AsNoTracking().FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
    dbPity.LegendaryCounter.Should().Be(0);
}

        [Fact]
public async Task OpenPack_WhenBothPitiesReady_ShouldPickHighestAndIncrementLower()
{
    await using var ctx = await DbTestHelper.CreateSqliteContextAsync();
    var service = new CardPackService(ctx);

    var exalted = ObjectFactory.GetRarity("Exalted");
    var legendary = ObjectFactory.GetRarity("Legendary");
    var common = ObjectFactory.GetRarity("Common");
    var tribe = ObjectFactory.GetTribe("Vampire");
    ctx.Rarities.AddRange(exalted, legendary, common);
    ctx.Tribes.Add(tribe);

    var pack = ObjectFactory.CreateCardPack(p => { 
        p.CardsInside = 1; 
        p.PityTimerThresholdExalted = 10; 
        p.PityTimerThresholdLegendary = 5; 
    });
    ctx.CardPacks.Add(pack);
    
    ctx.Cards.Add(ObjectFactory.CreateCard(pack: pack, specificRarity: exalted, specificTribe: tribe));
    ctx.Cards.Add(ObjectFactory.CreateCard(pack: pack, specificRarity: legendary, specificTribe: tribe));

    var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
    ctx.PackRarityProbabilities.Add(probs);

    var user = ObjectFactory.CreateUser();
    ctx.Users.Add(user);
    
    var pity = ObjectFactory.CreatePityTimer(user, pack, exaltedCounter: 9, legendaryCounter: 4);
    ctx.PityTimers.Add(pity);
    ctx.UserInventories.Add(ObjectFactory.CreateUserInventory(user, pack, 1));
    await ctx.SaveChangesAsync();

    var result = await service.OpenPackAsync(user.Id, pack.Id);

    result.ObtainedCards.First().RarityId.Should().Be(exalted.Id);

    var dbPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
    dbPity.ExaltedCounter.Should().Be(0);       
    dbPity.LegendaryCounter.Should().Be(5);     
}
    }
}