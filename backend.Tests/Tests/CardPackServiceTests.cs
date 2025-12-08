using backend.Data;
using backend.Models;
using backend.Services;
using backend.Tests.Factories;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;
using FluentAssertions;

namespace Backend.Tests
{
    public class CardPackServiceTests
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
        public async Task OpenPack_ReturnsCommon_WhenProbabilitiesAreZero()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var legendary = ObjectFactory.GetRarity("Legendary");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.AddRange(common, legendary);
            ctx.Tribes.Add(tribe);

         
            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var commonCard = ObjectFactory.CreateCard(c => c.Name = "Common One", pack, common, tribe);
            var legendaryCard = ObjectFactory.CreateCard(c => c.Name = "Legendary One", pack, legendary, tribe);
            ctx.Cards.AddRange(commonCard, legendaryCard);

      
            var probs = ObjectFactory.CreatePackRarityProbabilities(pack);
            ctx.PackRarityProbabilities.Add(probs);

     
            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            ctx.UserInventories.Add(new UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 1 });
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);

            result.ObtainedCards.Should().Contain(c => c.RarityId == common.Id);
        }

        [Fact]
        public async Task UpsertPackProbabilities_CreatesAndUpdates()
        {
            await using var ctx = await CreateSqliteContextAsync();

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

            // Update
            newProbs.CommonPercentage = 50;
            var updated = await service.UpsertPackProbabilitiesAsync(pack.Id, newProbs);
            updated.Should().NotBeNull();
            updated.CommonPercentage.Should().Be(50);
        }

        [Fact]
        public async Task GetCardPoolForPack_ReturnsSeededCards()
        {
            await using var ctx = await CreateSqliteContextAsync();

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
        public async Task OpenPack_WithProbButNoCards_ForThatRarity_IncrementsPity()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var legendary = ObjectFactory.GetRarity("Legendary");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.AddRange(common, legendary);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; p.PityTimerThresholdLegendary = 1; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

  
            var commonCard = ObjectFactory.CreateCard(c => c.Name = "Common Only", pack, common, tribe);
            ctx.Cards.Add(commonCard);


            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 0, legendaryPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            ctx.UserInventories.Add(new UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 1 });

     
            var pity = ObjectFactory.CreatePityTimer(user, pack, legendaryCounter: 0);
            ctx.PityTimers.Add(pity);

            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);

      
            var dbPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
            dbPity.LegendaryCounter.Should().Be(1);
        }

        [Fact]
        public async Task OpenPack_PityPriority_ExaltedBeforeLegendary()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var exalted = ObjectFactory.GetRarity("Exalted");
            var legendary = ObjectFactory.GetRarity("Legendary");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.AddRange(exalted, legendary);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; p.PityTimerThresholdExalted = 1; p.PityTimerThresholdLegendary = 2; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var exaltedCard = ObjectFactory.CreateCard(c => c.Name = "Exalted One", pack, exalted, tribe);
            var legendaryCard = ObjectFactory.CreateCard(c => c.Name = "Legendary One", pack, legendary, tribe);
            ctx.Cards.AddRange(exaltedCard, legendaryCard);

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage:0, rarePercentage:0, epicPercentage:0, exaltedPercentage:0, legendaryPercentage:0);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

            ctx.UserInventories.Add(new UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 1 });

  
            var pity = ObjectFactory.CreatePityTimer(user, pack, exaltedCounter: 1, legendaryCounter: 2);
            ctx.PityTimers.Add(pity);
            await ctx.SaveChangesAsync();

            var service = new CardPackService(ctx);
            var result = await service.OpenPackAsync(user.Id, pack.Id);


            result.ObtainedCards.Should().ContainSingle();
            result.ObtainedCards.First().RarityId.Should().Be(exalted.Id);


            var dbPity = await ctx.PityTimers.FirstAsync(p => p.UserId == user.Id && p.CardPackId == pack.Id);
            dbPity.ExaltedCounter.Should().Be(0);
            dbPity.LegendaryCounter.Should().Be(3);
        }

        [Fact]
        public async Task UpsertPackProbabilities_ReturnsNull_WhenPackMissing()
        {
            await using var ctx = await CreateSqliteContextAsync();
            var service = new CardPackService(ctx);

            var probs = new PackRarityProbabilities { CommonPercentage = 10, RarePercentage = 10, EpicPercentage = 10, LegendaryPercentage = 10, ExaltedPercentage = 60 };
            var result = await service.UpsertPackProbabilitiesAsync(9999, probs);
            result.Should().BeNull();
        }

        [Fact]
        public async Task OpenPack_DecrementsInventoryQuantity()
        {
            await using var ctx = await CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.Add(common);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var commonCard = ObjectFactory.CreateCard(c => c.Name = "Common A", pack, common, tribe);
            ctx.Cards.Add(commonCard);

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();

  
            var inventory = new UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = 2 };
            ctx.UserInventories.Add(inventory);

      
            var pity = ObjectFactory.CreatePityTimer(user, pack);
            ctx.PityTimers.Add(pity);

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
            await using var ctx = await CreateSqliteContextAsync();

            var common = ObjectFactory.GetRarity("Common");
            var tribe = ObjectFactory.GetTribe("Vampire");
            ctx.Rarities.Add(common);
            ctx.Tribes.Add(tribe);

            var pack = ObjectFactory.CreateCardPack(p => { p.CardsInside = 1; p.IsAvailable = true; });
            ctx.CardPacks.Add(pack);
            await ctx.SaveChangesAsync();

            var commonCard = ObjectFactory.CreateCard(c => c.Name = "Common A", pack, common, tribe);
            ctx.Cards.Add(commonCard);

            var probs = ObjectFactory.CreatePackRarityProbabilities(pack, commonPercentage: 100);
            ctx.PackRarityProbabilities.Add(probs);

            var user = ObjectFactory.CreateUser();
            ctx.Users.Add(user);
            await ctx.SaveChangesAsync();


            var service = new CardPackService(ctx);

            var ex = await Record.ExceptionAsync(() => service.OpenPackAsync(user.Id, pack.Id));
            ex.Should().NotBeNull();
            ex!.Message.Should().Contain("Not enough packs to open");
        }

    }



}
