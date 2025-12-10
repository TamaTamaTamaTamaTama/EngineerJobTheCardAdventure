using System.Data;
using backend.Data;
using backend.Models;
using backend.Interfaces;
using backend.Helpers;
using backend.DTOs;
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

        public async Task<CardPackDetailsDTO?> GetCardPackDetailsAsync(string? userId, int packId)
        {
            var pack = await _context.CardPacks.FindAsync(packId);
            if (pack == null) return null;

            var probs = await _context.PackRarityProbabilities
                .FirstOrDefaultAsync(p => p.CardPackId == packId);

            PityTimer? pity = null;
            if (!string.IsNullOrEmpty(userId))
            {
                pity = await _context.PityTimers
                    .FirstOrDefaultAsync(p => p.UserId == userId && p.CardPackId == packId);
            }

            var counters = new Dictionary<string, int>
            {
                { "Common", pity?.CommonCounter ?? 0 },
                { "Rare", pity?.RareCounter ?? 0 },
                { "Epic", pity?.EpicCounter ?? 0 },
                { "Legendary", pity?.LegendaryCounter ?? 0 },
                { "Exalted", pity?.ExaltedCounter ?? 0 }
            };

            return new CardPackDetailsDTO
            {
                Pack = pack,
                Probabilities = probs,
                PityCounters = counters
            };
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
            existingCardPack.PityTimerThresholdCommon = cardPack.PityTimerThresholdCommon;
            existingCardPack.PityTimerThresholdRare = cardPack.PityTimerThresholdRare;
            existingCardPack.PityTimerThresholdEpic = cardPack.PityTimerThresholdEpic;
            existingCardPack.PityTimerThresholdLegendary = cardPack.PityTimerThresholdLegendary;
            existingCardPack.PityTimerThresholdExalted = cardPack.PityTimerThresholdExalted;

            await _context.SaveChangesAsync();
            return existingCardPack;
        }

        public async Task<bool> AddCardToPackAsync(int packId, int cardId)
        {
            var card = await _context.Cards.FindAsync(cardId);
            var pack = await _context.CardPacks.FindAsync(packId);
            if (card == null || pack == null) return false;

            card.CardPackId = packId;
            _context.Cards.Update(card);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> RemoveCardFromPackAsync(int packId, int cardId)
        {
            var card = await _context.Cards.FindAsync(cardId);
            if (card == null) return false;
            if (card.CardPackId != packId) return false;

            try
            {
                card.CardPackId = 0;
                _context.Cards.Update(card);
                await _context.SaveChangesAsync();
                return true;
            }
            catch
            {
                return false;
            }
        }

        public async Task<PackRarityProbabilities?> UpsertPackProbabilitiesAsync(int packId, PackRarityProbabilities probs)
        {
            var pack = await _context.CardPacks.FindAsync(packId);
            if (pack == null) return null;

            var existing = await _context.PackRarityProbabilities.FirstOrDefaultAsync(p => p.CardPackId == packId);
            if (existing == null)
            {
                probs.CardPackId = packId;
                _context.PackRarityProbabilities.Add(probs);
                await _context.SaveChangesAsync();
                return probs;
            }

            existing.CommonPercentage = probs.CommonPercentage;
            existing.RarePercentage = probs.RarePercentage;
            existing.EpicPercentage = probs.EpicPercentage;
            existing.LegendaryPercentage = probs.LegendaryPercentage;
            existing.ExaltedPercentage = probs.ExaltedPercentage;

            await _context.SaveChangesAsync();
            return existing;
        }
        
        public async Task<OpenedCardPackDTO> OpenPackAsync(string userId, int packId)
        {
     
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            try
            {
                var pack = await _context.CardPacks.FindAsync(packId);
                if (pack == null) throw new Exception("Pack not found");

              
                var inventory = await _context.UserInventories
                    .FirstOrDefaultAsync(i => i.UserId == userId && i.CardPackId == packId);
                if (inventory == null || inventory.Quantity <= 0)
                    throw new Exception("Not enough packs to open");

                    var rows = await _context.UserInventories
                        .Where(i => i.UserId == userId && i.CardPackId == packId && i.Quantity > 0)
                        .ExecuteUpdateAsync(s => s.SetProperty(ui => ui.Quantity, ui => ui.Quantity - 1));

                    if (rows == 0)
                    {
                        throw new Exception("Not enough packs to open");
                    }

       
                inventory = await _context.UserInventories
                    .FirstOrDefaultAsync(i => i.UserId == userId && i.CardPackId == packId);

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

                var isCommonInPack = false;
                var isRareInPack = false;
                var isEpicInPack = false;
                var isLegendaryInPack = false;
                var isExaltedInPack = false;

                var exaltedPityAvailable = pack.PityTimerThresholdExalted.HasValue && pity.ExaltedCounter >= pack.PityTimerThresholdExalted.Value;
                var legendaryPityAvailable = pack.PityTimerThresholdLegendary.HasValue && pity.LegendaryCounter >= pack.PityTimerThresholdLegendary.Value;
                var epicPityAvailable = pack.PityTimerThresholdEpic.HasValue && pity.EpicCounter >= pack.PityTimerThresholdEpic.Value;
                var rarePityAvailable = pack.PityTimerThresholdRare.HasValue && pity.RareCounter >= pack.PityTimerThresholdRare.Value;
                var commonPityAvailable = pack.PityTimerThresholdCommon.HasValue && pity.CommonCounter >= pack.PityTimerThresholdCommon.Value;

                for (int i = 0; i < pack.CardsInside; i++)
                {
                    int rarity;

                    if (exaltedPityAvailable)
                    {
                        rarity = 5;
                        exaltedPityAvailable = false;
                    }
                    else if (legendaryPityAvailable)
                    {
                        rarity = 4;
                        legendaryPityAvailable = false;
                    }
                    else if (epicPityAvailable)
                    {
                        rarity = 3;
                        epicPityAvailable = false;
                    }
                    else if (rarePityAvailable)
                    {
                        rarity = 2;
                        rarePityAvailable = false;
                    }
                    else if (commonPityAvailable)
                    {
                        rarity = 1;
                        commonPityAvailable = false;
                    }
                    else
                    {
                        rarity = RollRarity(probs);
                    }

                    var pool = await _context.Cards
                        .Where(c => c.CardPackId == packId && c.RarityId == rarity)
                        .Include(c => c.Tribe)
                        .Include(c => c.Rarity)
                        .ToListAsync();

                    if (!pool.Any()) continue;

                    var card = pool[_random.Next(pool.Count)];
                    openedCards.Add(card);

                    switch (rarity)
                    {
                        case 1:
                            isCommonInPack = true; break;
                        case 2:
                            isRareInPack = true; break;
                        case 3:
                            isEpicInPack = true; break;
                        case 4:
                            isLegendaryInPack = true; break;
                        case 5:
                            isExaltedInPack = true; break;
                    }
                }

                IncrementPity(pity, pack, isCommonInPack, isRareInPack, isEpicInPack, isLegendaryInPack, isExaltedInPack);

                inventory.Quantity -= 1;

                var grouped = openedCards.GroupBy(c => c.Id)
                    .Select(g => new { CardId = g.Key, Count = g.Count(), Card = g.First() });

                foreach (var g in grouped)
                {
                    var collection = await _context.UserCollections
                        .FirstOrDefaultAsync(uc => uc.UserId == userId && uc.CardId == g.CardId);
                    if (collection == null)
                    {
                        collection = new UserCollections
                        {
                            UserId = userId,
                            CardId = g.CardId,
                            Quantity = g.Count
                        };
                        _context.UserCollections.Add(collection);
                    }
                    else
                    {
                        collection.Quantity += g.Count;
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                var obtained = openedCards.Select(c => new OpenedCardDTO
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    FlavorText = c.FlavorText,
                    Attack = c.Attack,
                    Health = c.Health,
                    ManaCost = c.ManaCost,
                    RarityId = c.RarityId,
                    Rarity = c.Rarity,
                    TribeId = c.TribeId,
                    Tribe = c.Tribe,
                    ImagePath = ImagePathHelper.Normalize(c.ImagePath, "CardsSplashArt", "placeholderCard.jpg")
                }).ToList();

                return new OpenedCardPackDTO
                {
                    PackId = packId,
                    ObtainedCards = obtained,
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
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }


       private void IncrementPity(PityTimer pity, CardPack pack, bool isCommonInPack, bool isRareInPack, bool isEpicInPack, bool isLegendaryInPack, bool isExaltedInPack)
        {
            if (pack.PityTimerThresholdCommon.HasValue)
            {
                if (isCommonInPack) pity.CommonCounter = 0;
                else pity.CommonCounter++;
            }

            if (pack.PityTimerThresholdRare.HasValue)
            {
                if (isRareInPack) pity.RareCounter = 0;
                else pity.RareCounter++;
            }

            if (pack.PityTimerThresholdEpic.HasValue)
            {
                if (isEpicInPack) pity.EpicCounter = 0;
                else pity.EpicCounter++;
            }

            if (pack.PityTimerThresholdLegendary.HasValue)
            {
                if (isLegendaryInPack) pity.LegendaryCounter = 0;
                else pity.LegendaryCounter++;
            }
             
            if (pack.PityTimerThresholdExalted.HasValue)
            {
                if (isExaltedInPack) pity.ExaltedCounter = 0;
                else pity.ExaltedCounter++;
            }
        }

private int RollRarity(List<PackRarityProbabilities> probs)
    {
    var p = probs.First();

   
    var total = p.CommonPercentage + p.RarePercentage + p.EpicPercentage + p.LegendaryPercentage + p.ExaltedPercentage;
    if (total <= 0)
    {
      
        return 1;
    }

    var roll = _random.NextDouble() * total;

    if (roll < p.CommonPercentage) return 1;
    roll -= p.CommonPercentage;

    if (roll < p.RarePercentage) return 2;
    roll -= p.RarePercentage;

    if (roll < p.EpicPercentage) return 3;
    roll -= p.EpicPercentage;

    if (roll < p.LegendaryPercentage) return 4;

    return 5;
}

    }
}