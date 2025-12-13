using backend.Data;
using backend.Models;
using backend.Services;
using Backend.Tests.Factories;
using FluentAssertions;
using Microsoft.Data.Sqlite; 
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Backend.Tests.Integration
{

public class PityTimerTest
{
    [Fact]
    public async Task ShouldDropLegendary()
    {
        await using var ctx = await DbTestHelper.CreateSqliteContextAsync();

        var commonRarity = ObjectFactory.GetRarity("Common");
        var legendaryRarity = ObjectFactory.GetRarity("Legendary");
        var vampireTribe = ObjectFactory.GetTribe("Vampire");

        ctx.Rarities.AddRange(commonRarity, legendaryRarity);
        ctx.Tribes.Add(vampireTribe);

        var pack = ObjectFactory.CreateCardPack(p => 
        { 
            p.Name = "Pity Test Pack";
            p.CardsInside = 1; 
            p.PityTimerThresholdLegendary = 2; 
        });


        var commonCard = ObjectFactory.CreateCard(c => c.Name = "Common One", pack, commonRarity, vampireTribe);
        var legendaryCard = ObjectFactory.CreateCard(c => c.Name = "Legendary One", pack, legendaryRarity, vampireTribe);

        var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100, legendaryPercentage: 0);

        var user = ObjectFactory.CreateUser();


        var pityTimer = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 2);


        var inventory = new UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 1 };

        ctx.CardPacks.Add(pack);
        ctx.Cards.AddRange(commonCard, legendaryCard);
        ctx.PackRarityProbabilities.Add(probs);
        ctx.Users.Add(user);
        ctx.PityTimers.Add(pityTimer);
        ctx.UserInventories.Add(inventory);
        
        await ctx.SaveChangesAsync();


        var service = new CardPackService(ctx);
        var result = await service.OpenPackAsync(user.Id, pack.Id);


        result.ObtainedCards.Should().Contain(c => c.RarityId == legendaryRarity.Id, 
            "because the pity timer threshold was reached, guaranteeing a legendary drop");

        result.UpdatedPityTimers.Should()
            .ContainKey("Legendary")
            .WhoseValue.Should().Be(0, "because the legendary counter resets after a drop");

        var dbPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
        dbPity.LegendaryCounter.Should().Be(0, "because the database record should be updated");
    }
}
}