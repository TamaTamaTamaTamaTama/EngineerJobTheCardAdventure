using System.Data;
using backend.Data;
using backend.Models;
using backend.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Runtime.CompilerServices;
using backend.Helpers;

namespace backend.Services
{
    public class CardPackService : ICardPackService
    {
        private readonly AppDbContext _context;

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
            var cardPacks = await _context.CardPacks.ToListAsync();
            
            return cardPacks;
        }

        public async Task<List<CardPack>> GetAvailableCardPacks()
        {
            var cardPacks = await _context.CardPacks
                .Where(cp => cp.IsAvailable)
                .ToListAsync();

            return cardPacks;
        }

        public async Task<CardPack?> GetCardPackByIdAsync(int id)
        {
            var cp = await _context.CardPacks.FindAsync(id);
            return cp;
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
            cardPack.ImagePath = cardPack.ImagePath;
            _context.CardPacks.Add(cardPack);
            await _context.SaveChangesAsync();
            return cardPack;
        }

        public async Task<bool> DeleteCardPackAsync(int id)
        {
            var cardPack = await _context.CardPacks.FindAsync(id);
            if (cardPack == null) return false;

            _context.CardPacks.Remove(cardPack);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<CardPack?> UpdateCardPackAsync(int id, CardPack cardPack)
        {
            var existingCardPack = await _context.CardPacks.FindAsync(id);
            if (existingCardPack == null) return null;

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

            card.CardPackId = 0;
            _context.Cards.Update(card);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<PackRarityProbabilities?> UpsertPackProbabilitiesAsync(int packId, PackRarityProbabilities probs)
        {
            var pack = await _context.CardPacks.FindAsync(packId);
            if (pack == null) return null;

            var existing = await _context.PackRarityProbabilities.FirstOrDefaultAsync(p => p.CardPackId == packId);
            if (existing == null)
            {
                var newProbs = new PackRarityProbabilities
                {
                    CardPackId = packId,
                    CommonPercentage = probs.CommonPercentage,
                    RarePercentage = probs.RarePercentage,
                    EpicPercentage = probs.EpicPercentage,
                    LegendaryPercentage = probs.LegendaryPercentage,
                    ExaltedPercentage = probs.ExaltedPercentage
                };
                _context.PackRarityProbabilities.Add(newProbs);
                await _context.SaveChangesAsync();
                return newProbs;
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
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted);
            try
            {
                var pack = await _context.CardPacks.FindAsync(packId);
                if (pack == null) throw new Exception("Pack not found");

                var inventory = await _context.UserInventories
                    .FirstOrDefaultAsync(i => i.UserId == userId && i.CardPackId == packId);

                if (inventory == null || inventory.Quantity <= 0)
                    throw new Exception("Not enough packs to open");

                var cardPool = await GetCardPoolForPackAsync(packId);
                if (!cardPool.Any()) throw new Exception("No cards available in this pack");

                var prob = await _context.PackRarityProbabilities
                    .FirstOrDefaultAsync(p => p.CardPackId == packId);

                if (prob == null) throw new Exception("No rarity probabilities defined");

                double totalChance = prob.CommonPercentage + prob.RarePercentage +
                                     prob.EpicPercentage + prob.LegendaryPercentage +
                                     prob.ExaltedPercentage;

                if (Math.Abs(totalChance - 100.0) > 0.001)
                {
                    throw new Exception($"Invalid probability sum: {totalChance}%. It must be exactly 100%.");
                }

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

                inventory.Quantity -= 1;

                var openedCards = new List<Card>();
                bool foundCommon = false, foundRare = false, foundEpic = false, foundLegendary = false, foundExalted = false;

                for (int i = 0; i < pack.CardsInside; i++)
                {
                    int selectedRarityId;

                    if (pack.PityTimerThresholdExalted > 0 && pity.ExaltedCounter >= pack.PityTimerThresholdExalted)
                        selectedRarityId = 5;
                    else if (pack.PityTimerThresholdLegendary > 0 && pity.LegendaryCounter >= pack.PityTimerThresholdLegendary)
                        selectedRarityId = 4;
                    else if (pack.PityTimerThresholdEpic > 0 && pity.EpicCounter >= pack.PityTimerThresholdEpic)
                        selectedRarityId = 3;
                    else if (pack.PityTimerThresholdRare > 0 && pity.RareCounter >= pack.PityTimerThresholdRare)
                        selectedRarityId = 2;
                    else if (pack.PityTimerThresholdCommon > 0 && pity.CommonCounter >= pack.PityTimerThresholdCommon)
                        selectedRarityId = 1;
                    else
                        selectedRarityId = RollRarity(prob);

                    var cardsOfRarity = cardPool.Where(c => c.RarityId == selectedRarityId).ToList();

                    if (!cardsOfRarity.Any())
                    {
                        throw new Exception($" No cards with RarityId {selectedRarityId} found for PackId {packId}.");
                    }

                    var card = cardsOfRarity[Random.Shared.Next(cardsOfRarity.Count)];
                    openedCards.Add(card);
                    if (selectedRarityId == 1) { foundCommon = true; pity.CommonCounter = 0; }
                    if (selectedRarityId == 2) { foundRare = true; pity.RareCounter = 0; }
                    if (selectedRarityId == 3) { foundEpic = true; pity.EpicCounter = 0; }
                    if (selectedRarityId == 4) { foundLegendary = true; pity.LegendaryCounter = 0; }
                    if (selectedRarityId == 5) { foundExalted = true; pity.ExaltedCounter = 0; }
                }

                if(!foundCommon)
                {
                    pity.CommonCounter++;
                }
                if(!foundRare)
                {
                    pity.RareCounter++;
                }
                if(!foundEpic)
                {
                    pity.EpicCounter++;
                }
                if(!foundLegendary)
                {
                    pity.LegendaryCounter++;
                }
                if(!foundExalted)
                {
                    pity.ExaltedCounter++;
                }

                var cardIds = openedCards.Select(c => c.Id).Distinct().ToList();
                var existingCollections = await _context.UserCollections
                    .Where(uc => uc.UserId == userId && cardIds.Contains(uc.CardId))
                    .ToDictionaryAsync(uc => uc.CardId);

                foreach (var card in openedCards)
                {
                    if (existingCollections.TryGetValue(card.Id, out var collection))
                        collection.Quantity++;
                    else
                    {
                        var newCol = new UserCollections { UserId = userId, CardId = card.Id, Quantity = 1 };
                        _context.UserCollections.Add(newCol);
                        existingCollections[card.Id] = newCol;
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return MapToDTO(openedCards, inventory.Quantity, pity, packId);
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private int RollRarity(PackRarityProbabilities p)
        {
            var roll = Random.Shared.NextDouble() * 100.0;
            if (roll < p.CommonPercentage) return 1;
            roll -= p.CommonPercentage;
            if (roll < p.RarePercentage) return 2;
            roll -= p.RarePercentage;
            if (roll < p.EpicPercentage) return 3;
            roll -= p.EpicPercentage;
            if (roll < p.LegendaryPercentage) return 4;
            return 5;
        }

        private OpenedCardPackDTO MapToDTO(List<Card> cards, int remainingPacks, PityTimer pity, int packId)
        {
            var obtained = cards.Select(c => new OpenedCardDTO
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
                ImagePath = c.ImagePath
            }).ToList();

            return new OpenedCardPackDTO
            {
                PackId = packId,
                ObtainedCards = obtained,
                RemainingPacks = remainingPacks,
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
    }
}