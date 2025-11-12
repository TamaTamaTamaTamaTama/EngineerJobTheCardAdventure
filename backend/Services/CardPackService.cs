using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using backend.Data;
using backend.Models;
using backend.DTOs;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class CardPackService : ICardPackService
    {
        private readonly AppDbContext _context;
        private readonly Random _random = new();

        public CardPackService(AppDbContext context)
        {
            _context = context;
        }

       public async Task<List<Card>> GetCardPoolForPackAsync(int packId)
        {
            return await _context.Cards
                .Where(c => c.CardPackId == packId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<CardPack>> GetAllCardPacksAsync()
        {
            return await _context.CardPacks.ToListAsync();
        }

        public async Task<List<CardPack>> GetAvailableCardPacks()
        {
            return await _context.CardPacks
                .Where(cp => cp.IsAvailable)
                .ToListAsync();
        }

        public async Task<CardPack?> GetCardPackByIdAsync(int id)
        {
            return await _context.CardPacks.FindAsync(id);
        }

        public async Task<CardPack> CreateCardPackAsync(CardPack cardPack)
        {
            _context.CardPacks.Add(cardPack);
            await _context.SaveChangesAsync();
            return cardPack;
        }

        public async Task<bool> DeleteCardPackAsync(int id)
        {
            var cardPack = await _context.CardPacks.FindAsync(id);
            if (cardPack == null)
            {
                return false;
            }

            _context.CardPacks.Remove(cardPack);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<CardPack?> UpdateCardPackAsync(int id, CardPack cardPack)
        {
            var existingCardPack = await _context.CardPacks.FindAsync(id);
            if (existingCardPack == null)
            {
                return null;
            }

            existingCardPack.Name = cardPack.Name;
            existingCardPack.Price = cardPack.Price;
            existingCardPack.CardsInside = cardPack.CardsInside;
            existingCardPack.IsAvailable = cardPack.IsAvailable;

            existingCardPack.ImagePath = cardPack.ImagePath;

            await _context.SaveChangesAsync();
            return existingCardPack;
        }
        
        public async Task<OpenedCardPackDTO> OpenPackAsync(string userId, int packId)
            {
            var pack = await _context.CardPacks.FindAsync(packId);
            if (pack == null) throw new Exception("Pack not found");

            var inventory = await _context.UserInventories
                .FirstOrDefaultAsync(i => i.UserId == userId && i.CardPackId == packId);
            if (inventory == null || inventory.Quantity <= 0)
                throw new Exception("Not enough packs to open");

            var probs = await _context.PackRarityProbabilities
                .Where(p => p.CardPackId == packId)
                .ToListAsync();
            if (probs.Count == 0)
                throw new Exception("No rarity probabilities defined for this pack");

            var pity = await _context.PityTimers
                .FirstOrDefaultAsync(p => p.UserId == userId && p.CardPackId == packId);

            if (pity == null)
            {
                pity = new PityTimer
                {
                    UserId = userId,
                    CardPackId = packId,
                    CommonCounter = 0,
                    RareCounter = 0,
                    EpicCounter = 0,
                    LegendaryCounter = 0,
                    ExaltedCounter = 0
                };
                _context.PityTimers.Add(pity);
            }

            var openedCards = new List<Card>();

            for (int i = 0; i < pack.CardsInside; i++)
            {
                var rarity = RollRarity(probs, pity, pack);
                var pool = await _context.Cards
                    .Where(c => c.CardPackId == packId && c.RarityId == rarity)
                    .ToListAsync();

                if (!pool.Any()) continue;

                var card = pool[_random.Next(pool.Count)];
                openedCards.Add(card);

                IncrementPity(pity, rarity, pack);
            }

            inventory.Quantity -= 1;

            foreach (var c in openedCards)
            {
                var collection = await _context.UserCollections
                    .FirstOrDefaultAsync(uc => uc.UserId == userId && uc.CardId == c.Id);
                if (collection == null)
                {
                    collection = new UserCollections
                    {
                        UserId = userId,
                        CardId = c.Id,
                        Quantity = 1
                    };
                    _context.UserCollections.Add(collection);
                }
                else
                {
                    collection.Quantity += 1;
                }
            }

            await _context.SaveChangesAsync();

            return new OpenedCardPackDTO
            {
                PackId = packId,
                ObtainedCards = openedCards,
                RemainingPacks = inventory.Quantity,
                UpdatedPityTimers = new Dictionary<string, int>
                {
                    { "Common", pity.CommonCounter },
                    { "Rare", pity.RareCounter },
                    { "Epic", pity.EpicCounter },
                    { "Legendary", pity.LegendaryCounter },
                    { "Exalted", pity.ExaltedCounter }
                }
            };
        }


       private void IncrementPity(PityTimer pity, int rarity, CardPack pack)
        {
            if (pack.PityTimerThresholdCommon.HasValue)
            {
                pity.CommonCounter++;
            }

            if (pack.PityTimerThresholdRare.HasValue)
            {
                pity.RareCounter++;
            }


            if (pack.PityTimerThresholdEpic.HasValue)
            {
                pity.EpicCounter++;
            }

            if (pack.PityTimerThresholdLegendary.HasValue)
            {
                pity.LegendaryCounter++;
            }
             
            if (pack.PityTimerThresholdExalted.HasValue)
            {
                 pity.ExaltedCounter++; 
            }
        

            if (rarity == 5 && pack.PityTimerThresholdCommon.HasValue) pity.CommonCounter = 0;
            if (rarity == 4 && pack.PityTimerThresholdRare.HasValue) pity.RareCounter = 0;
            if (rarity == 3 && pack.PityTimerThresholdEpic.HasValue) pity.EpicCounter = 0;
            if (rarity == 2 && pack.PityTimerThresholdLegendary.HasValue) pity.LegendaryCounter = 0;
            if (rarity == 1 && pack.PityTimerThresholdExalted.HasValue) pity.ExaltedCounter = 0;
        }

private int RollRarity(List<PackRarityProbabilities> probs, PityTimer pity, CardPack pack)
    {
    var p = probs.First();

    if (pack.PityTimerThresholdExalted.HasValue &&
        pity.ExaltedCounter >= pack.PityTimerThresholdExalted.Value)
        return 5; 

    if (pack.PityTimerThresholdLegendary.HasValue &&
        pity.LegendaryCounter >= pack.PityTimerThresholdLegendary.Value)
        return 4; 

    if (pack.PityTimerThresholdEpic.HasValue &&
        pity.EpicCounter >= pack.PityTimerThresholdEpic.Value)
        return 3; 

    if (pack.PityTimerThresholdRare.HasValue &&
        pity.RareCounter >= pack.PityTimerThresholdRare.Value)
        return 2;

    if (pack.PityTimerThresholdCommon.HasValue &&
        pity.CommonCounter >= pack.PityTimerThresholdCommon.Value)
        return 1;


    var roll = _random.NextDouble() * 100.0;
    if (roll <= p.CommonPercentage)
        return 1;
    if (roll <= p.CommonPercentage + p.RarePercentage)
        return 2;
    if (roll <= p.CommonPercentage + p.RarePercentage + p.EpicPercentage)
        return 3;
    if (roll <= p.CommonPercentage + p.RarePercentage + p.EpicPercentage + p.LegendaryPercentage)
        return 4;

   
    return 1; 
}




    }
}