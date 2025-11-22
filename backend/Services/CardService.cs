using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class CardService : ICardService
    {   
        private readonly AppDbContext _context;


        public CardService(AppDbContext context)
        {
            _context = context;
        } 

        public async Task<List<Card>> GetAllCardsAsync()
        {
            return await _context.Cards
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .OrderByDescending(c => c.RarityId)
                .ToListAsync(); 
        }

    public async Task<List<OwnedCardDTO>> GetAllCardsOwned(string userId)
    {
        return await _context.UserCollections
            .Where(uc => uc.UserId == userId)
            .Include(uc => uc.Card)
                .ThenInclude(c => c.Rarity)
            .Include(uc => uc.Card)
                .ThenInclude(c => c.Tribe)
            .Select(uc => new OwnedCardDTO
            {
                Card = uc.Card,
                Quantity = uc.Quantity
            })
            .OrderByDescending(oc => oc.Card.RarityId)
            .ToListAsync();
    }

        public async Task<List<Card>> GetCardsByCardPackAsync(int cardPackId)
        {
            return await _context.Cards
                .Where(c => c.CardPackId == cardPackId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<Card>> GetCardsByRarityAsync(int rarityId)
        {
            return await _context.Cards
                .Where(c => c.RarityId == rarityId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<Card>> GetCardsByTribeAsync(int tribeId)
        {
            return await _context.Cards
                .Where(c => c.TribeId == tribeId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<Rarity>> GetAllRaritiesAsync()
        {
            return await _context.Rarities
                .OrderBy(r => r.Id)
                .ToListAsync();
        }

        public async Task<CardOperationResultDTO> CraftCardAsync(string userId, int cardId, int quantity)
        {
            if (quantity <= 0) quantity = 1;

            var card = await _context.Cards
                .Include(c => c.Rarity)
                .FirstOrDefaultAsync(c => c.Id == cardId);

            if (card == null)
            {
                return new CardOperationResultDTO { Success = false, Message = "Card not found" };
            }

            long costPerUnit = card.Rarity.CraftingCost;
            long totalCost = costPerUnit * quantity;

            await using var tx = await _context.Database.BeginTransactionAsync();
            try
            {
                var rows = await _context.Users
                    .Where(u => u.Id == userId && u.PremiumCurrency >= totalCost)
                    .ExecuteUpdateAsync(u => u.SetProperty(x => x.PremiumCurrency, x => x.PremiumCurrency - totalCost));

                if (rows == 0)
                {
                    await tx.RollbackAsync();
                    return new CardOperationResultDTO { Success = false, Message = "Insufficient premium currency" };
                }

                var owned = await _context.UserCollections
                    .FirstOrDefaultAsync(uc => uc.UserId == userId && uc.CardId == cardId);

                if (owned != null)
                {
                    owned.Quantity += quantity;
                    _context.UserCollections.Update(owned);
                }
                else
                {
                    owned = new UserCollections { UserId = userId, CardId = cardId, Quantity = quantity };
                    await _context.UserCollections.AddAsync(owned);
                }

                await _context.SaveChangesAsync();

                var updatedUser = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);

                await tx.CommitAsync();

                return new CardOperationResultDTO
                {
                    Success = true,
                    Message = "Card crafted",
                    NewBalance = (int)(updatedUser?.PremiumCurrency ?? 0),
                    CardId = cardId,
                    QuantityChange = quantity
                };
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync();
                return new CardOperationResultDTO { Success = false, Message = "Server error: " + ex.Message };
            }
        }

        public async Task<CardOperationResultDTO> DisenchantCardGoldAsync(string userId, int cardId, int quantity)
        {
            if (quantity <= 0) quantity = 1;
            var card = await _context.Cards
                .Include(c => c.Rarity)
                .FirstOrDefaultAsync(c => c.Id == cardId);

            if (card == null)
            {
                return new CardOperationResultDTO { Success = false, Message = "Card not found" };
            }
            await using var tx = await _context.Database.BeginTransactionAsync();
            try
            {
               
                var rows = await _context.UserCollections
                    .Where(uc => uc.UserId == userId && uc.CardId == cardId && uc.Quantity >= quantity)
                    .ExecuteUpdateAsync(uc => uc.SetProperty(x => x.Quantity, x => x.Quantity - quantity));

                if (rows == 0)
                {
                    await tx.RollbackAsync();
                    return new CardOperationResultDTO
                    {
                        Success = false,
                        Message = "Not enough copies to disenchant"
                    };
                }

                await _context.UserCollections
                    .Where(uc => uc.UserId == userId && uc.CardId == cardId && uc.Quantity <= 0)
                    .ExecuteDeleteAsync();

                long goldPerUnit = card.Rarity.DisenchantGold;
                long goldGain = goldPerUnit * quantity;
                var updatedRows = await _context.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(u => u.SetProperty(x => x.TotalCoins, x => x.TotalCoins + goldGain));

                if (updatedRows == 0)
                {
                    await tx.RollbackAsync();
                    return new CardOperationResultDTO
                    {
                        Success = false,
                        Message = "User not found"
                    };
                }
                var updatedUser = await _context.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(u => u.Id == userId);

                await tx.CommitAsync();

                return new CardOperationResultDTO
                {
                    Success = true,
                    Message = "Disenchant successful",
                    NewBalance = (int)(updatedUser?.TotalCoins ?? 0), 
                    CardId = cardId,
                    QuantityChange = -quantity
                };
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync();
                return new CardOperationResultDTO
                {
                    Success = false,
                    Message = "Server error: " + ex.Message
                };
            }
        }

        public async Task<CardOperationResultDTO> DisenchantCardDustAsync(string userId, int cardId, int quantity)
        {
            if (quantity <= 0) quantity = 1;
            var card = await _context.Cards
                .Include(c => c.Rarity)
                .FirstOrDefaultAsync(c => c.Id == cardId);

            if (card == null)
            {
                return new CardOperationResultDTO { Success = false, Message = "Card not found" };
            }
            await using var tx = await _context.Database.BeginTransactionAsync();
            try
            {
               
                var rows = await _context.UserCollections
                    .Where(uc => uc.UserId == userId && uc.CardId == cardId && uc.Quantity >= quantity)
                    .ExecuteUpdateAsync(uc => uc.SetProperty(x => x.Quantity, x => x.Quantity - quantity));

                if (rows == 0)
                {
                    await tx.RollbackAsync();
                    return new CardOperationResultDTO
                    {
                        Success = false,
                        Message = "Not enough copies to disenchant"
                    };
                }

                await _context.UserCollections
                    .Where(uc => uc.UserId == userId && uc.CardId == cardId && uc.Quantity <= 0)
                    .ExecuteDeleteAsync();

                long dustPerUnit = card.Rarity.DisenchantDust;
                long dustGain = dustPerUnit * quantity;
                var updatedRows = await _context.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(u => u.SetProperty(x => x.PremiumCurrency, x => x.PremiumCurrency + dustGain));

                if (updatedRows == 0)
                {
                    await tx.RollbackAsync();
                    return new CardOperationResultDTO
                    {
                        Success = false,
                        Message = "User not found"
                    };
                }
                var updatedUser = await _context.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(u => u.Id == userId);

                await tx.CommitAsync();

                return new CardOperationResultDTO
                {
                    Success = true,
                    Message = "Disenchant successful",
                    NewBalance = (int)(updatedUser?.PremiumCurrency ?? 0), 
                    CardId = cardId,
                    QuantityChange = -quantity
                };
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync();
                return new CardOperationResultDTO
                {
                    Success = false,
                    Message = "Server error: " + ex.Message
                };
            }
        }
    }
}