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

        public async Task<PagedResult<Card>> GetCardsAsync(DTOs.CardQueryParameters queryParameters)
        {
            var query = _context.Cards
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .AsQueryable();

            if (queryParameters == null) queryParameters = new DTOs.CardQueryParameters();

            if (queryParameters.TribeId.HasValue)
            {
                query = query.Where(c => c.TribeId == queryParameters.TribeId.Value);
            }

            if (queryParameters.CardPackId.HasValue)
            {
                query = query.Where(c => c.CardPackId == queryParameters.CardPackId.Value);
            }

            if (queryParameters.RarityId.HasValue)
            {
                query = query.Where(c => c.RarityId == queryParameters.RarityId.Value);
            }

            if (queryParameters.MinAttack.HasValue)
            {
                query = query.Where(c => c.Attack >= queryParameters.MinAttack.Value);
            }
            if (queryParameters.MaxAttack.HasValue)
            {
                query = query.Where(c => c.Attack <= queryParameters.MaxAttack.Value);
            }

            if (queryParameters.MinHealth.HasValue)
            {
                query = query.Where(c => c.Health >= queryParameters.MinHealth.Value);
            }
            if (queryParameters.MaxHealth.HasValue)
            {
                query = query.Where(c => c.Health <= queryParameters.MaxHealth.Value);
            }

            if (queryParameters.MinMana.HasValue)
            {
                query = query.Where(c => c.ManaCost >= queryParameters.MinMana.Value);
            }
            if (queryParameters.MaxMana.HasValue)
            {
                query = query.Where(c => c.ManaCost <= queryParameters.MaxMana.Value);
            }

            if (!string.IsNullOrWhiteSpace(queryParameters.Name))
            {
                var name = queryParameters.Name.Trim().ToLower();
                query = query.Where(c => EF.Functions.Like(c.Name.ToLower(), $"%{name}%"));
            }

            var sort = queryParameters.Sort?.Trim().ToLower();
            var desc = string.Equals(queryParameters.Order, "desc", StringComparison.OrdinalIgnoreCase);

            switch (sort)
            {
                case "tribe":
                    query = desc ? query.OrderByDescending(c => c.TribeId).ThenBy(c => c.Name) : query.OrderBy(c => c.TribeId).ThenBy(c => c.Name);
                    break;
                case "attack":
                    query = desc ? query.OrderByDescending(c => c.Attack).ThenBy(c => c.Name) : query.OrderBy(c => c.Attack).ThenBy(c => c.Name);
                    break;
                case "health":
                    query = desc ? query.OrderByDescending(c => c.Health).ThenBy(c => c.Name) : query.OrderBy(c => c.Health).ThenBy(c => c.Name);
                    break;
                case "mana":
                    query = desc ? query.OrderByDescending(c => c.ManaCost).ThenBy(c => c.Name) : query.OrderBy(c => c.ManaCost).ThenBy(c => c.Name);
                    break;
                case "rarity":
                    query = desc ? query.OrderByDescending(c => c.RarityId).ThenBy(c => c.Name) : query.OrderBy(c => c.RarityId).ThenBy(c => c.Name);
                    break;
                case "name":
                    query = desc ? query.OrderByDescending(c => c.Name) : query.OrderBy(c => c.Name);
                    break;
                default:
                    query = query.OrderByDescending(c => c.RarityId).ThenBy(c => c.Name);
                    break;
            }

            var page = queryParameters.Page < 1 ? 1 : queryParameters.Page;
            var pageSize = queryParameters.PageSize < 1 ? 8 : queryParameters.PageSize;
            pageSize = pageSize > 200 ? 200 : pageSize;

            var totalCount = await query.CountAsync();

            var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

            var totalPages = pageSize == 0 ? 0 : (int)Math.Ceiling((double)totalCount / pageSize);

            return new PagedResult<Card>
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = totalPages
            };
        }

        public async Task<List<Rarity>> GetAllRaritiesAsync()
        {
            return await _context.Rarities
                .OrderBy(r => r.Id)
                .ToListAsync();
        }

        public async Task<Card?> GetCardByIdAsync(int id)
        {
            return await _context.Cards
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<Card> CreateCardAsync(DTOs.CardCreateDto dto)
        {
            var card = new Card
            {
                Name = dto.Name?.Trim() ?? string.Empty,
                Description = dto.Description ?? string.Empty,
                FlavorText = dto.FlavorText ?? string.Empty,
                TribeId = dto.TribeId,
                RarityId = dto.RarityId ?? 0,
                Attack = dto.Attack ?? 0,
                Health = dto.Health ?? 0,
                ManaCost = dto.ManaCost ?? 0,
                CardPackId = dto.CardPackId ?? 0
            };

            _context.Cards.Add(card);
            await _context.SaveChangesAsync();

            if (dto.CardPackId.HasValue)
            {
                var pack = await _context.CardPacks.AsNoTracking().FirstOrDefaultAsync(p => p.Id == dto.CardPackId.Value);
                if (pack != null)
                {
                    var baseName = (pack.NormalizedName ?? "card").Trim();

                    var existing = await _context.Cards
                        .Where(c => c.CardPackId == pack.Id && !string.IsNullOrEmpty(c.ImagePath) && (c.ImagePath.StartsWith(baseName + "-") || c.ImagePath.StartsWith(baseName)))
                        .Select(c => c.ImagePath)
                        .ToListAsync();

                    int maxIndex = 0;
                    foreach (var ip in existing)
                    {
                        var nameOnly = Path.GetFileNameWithoutExtension(ip ?? string.Empty) ?? string.Empty;
                        if (nameOnly.StartsWith(baseName + "-"))
                        {
                            var suffix = nameOnly.Substring((baseName + "-").Length);
                            if (int.TryParse(suffix, out var n))
                            {
                                if (n > maxIndex) maxIndex = n;
                            }
                        }
                    }

                    var next = maxIndex + 1;
                    var imageFileName = $"{baseName}-{next}";
                    card.ImagePath = imageFileName;
                    _context.Cards.Update(card);
                    await _context.SaveChangesAsync();
                }
            }

            return card;
        }

        public async Task<Card?> UpdateCardAsync(int id, DTOs.CardUpdateDto dto)
        {
            var card = await _context.Cards.FirstOrDefaultAsync(c => c.Id == id);
            if (card == null) return null;

            if (dto.Name != null) card.Name = dto.Name.Trim();
            if (dto.Description != null) card.Description = dto.Description;
            if (dto.FlavorText != null) card.FlavorText = dto.FlavorText;
            if (dto.TribeId.HasValue) card.TribeId = dto.TribeId.Value;
            if (dto.RarityId.HasValue) card.RarityId = dto.RarityId.Value;
            if (dto.Attack.HasValue) card.Attack = dto.Attack.Value;
            if (dto.Health.HasValue) card.Health = dto.Health.Value;
            if (dto.ManaCost.HasValue) card.ManaCost = dto.ManaCost.Value;
            if (dto.ImagePath != null) card.ImagePath = dto.ImagePath;
            if (dto.CardPackId.HasValue) card.CardPackId = dto.CardPackId.Value;

            _context.Cards.Update(card);
            await _context.SaveChangesAsync();

            return card;
        }

        public async Task<bool> DeleteCardAsync(int id)
        {
            var card = await _context.Cards.FirstOrDefaultAsync(c => c.Id == id);
            if (card == null) return false;

            _context.Cards.Remove(card);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<Tribe>> GetAllTribesAsync()
        {
            return await _context.Tribes
                .OrderBy(t => t.Id)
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
                    NewBalance = updatedUser?.PremiumCurrency ?? 0,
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
                    NewBalance = updatedUser?.TotalCoins ?? 0, 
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
                    NewBalance = updatedUser?.PremiumCurrency ?? 0, 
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