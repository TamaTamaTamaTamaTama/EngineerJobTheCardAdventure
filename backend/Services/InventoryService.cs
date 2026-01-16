using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Interfaces;
using Microsoft.EntityFrameworkCore;
using backend.Helpers;

namespace backend.Services
{
    public class InventoryService(AppDbContext context) : IInventoryService
    {
        public async Task<List<UserInventoryDTO>> GetUserInventoryAsync(string userId)
        {
            var inventory = await context.UserInventories
                .Include(ui => ui.CardPack)
                .Where(ui => ui.UserId == userId && ui.Quantity > 0)
                .Select(ui => new UserInventoryDTO
                {
                    Id = ui.Id,
                    UserId = ui.UserId,
                    CardPackId = ui.CardPackId,
                    Quantity = ui.Quantity,
                    CardPack = ui.CardPack
                })
                .ToListAsync();

            return inventory;
        }

        public async Task<UserInventory?> AddCardPackToUserAsync(string userId, int cardPackId, int quantity = 1)
        {
            var user = await context.Users.FindAsync(userId);
            var cardPack = await context.CardPacks.FindAsync(cardPackId);

            if (user == null || cardPack == null)
                return null;

            var existingItem = await context.UserInventories
                .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == cardPackId);

            if (existingItem != null)
            {
                existingItem.Quantity += quantity;
            }
            else
            {
                existingItem = new UserInventory
                {
                    UserId = userId,
                    CardPackId = cardPackId,
                    Quantity = quantity
                };
                context.UserInventories.Add(existingItem);
            }

            await context.SaveChangesAsync();
            return await context.UserInventories
                .Include(ui => ui.CardPack)
                .FirstOrDefaultAsync(ui => ui.Id == existingItem.Id);
        }

        public async Task<bool> RemoveCardPackFromUserAsync(string userId, int cardPackId, int quantity = 1)
        {
            var inventoryItem = await context.UserInventories
                .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == cardPackId);

            if (inventoryItem == null || inventoryItem.Quantity < quantity)
                return false;

            inventoryItem.Quantity -= quantity;

            if (inventoryItem.Quantity <= 0)
                context.UserInventories.Remove(inventoryItem);

            await context.SaveChangesAsync();
            return true;
        }

        public async Task<PurchaseResultDTO?> PurchaseCardPackAsync(string userId, int cardPackId, int quantity = 1)
        {
            if (quantity <= 0)
            {
                return null;
            }            
            var user = await context.Users.FindAsync(userId);
            var cardPack = await context.CardPacks.FindAsync(cardPackId);

            if (user == null || cardPack == null || !cardPack.IsAvailable)
                return null;

          
            var price = cardPack.Price;
            var totalCost = price * quantity;

            if (user.TotalCoins < totalCost)
                return null;

            await using var tx = await context.Database.BeginTransactionAsync();
            try
            {
                user.TotalCoins -= totalCost;

                var existingItem = await context.UserInventories
                    .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == cardPackId);

                if (existingItem != null)
                {
                    existingItem.Quantity += quantity;
                    context.UserInventories.Update(existingItem);
                }
                else
                {
                    existingItem = new UserInventory
                    {
                        UserId = userId,
                        CardPackId = cardPackId,
                        Quantity = quantity
                    };
                    await context.UserInventories.AddAsync(existingItem);
                }

                await context.SaveChangesAsync();
                await tx.CommitAsync();

                var inventory = await context.UserInventories
                    .Include(ui => ui.CardPack)
                    .FirstOrDefaultAsync(ui => ui.Id == existingItem.Id);

                return new PurchaseResultDTO
                {
                    Inventory = inventory,
                    NewCoinBalance = user.TotalCoins,
                    Message = "Purchase successful"
                };
            }
            catch
            {
                await tx.RollbackAsync();
                return null;
            }
        }

        public async Task<int> GetCardPackQuantityAsync(string userId, int cardPackId)
        {
            var inventoryItem = await context.UserInventories
                .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == cardPackId);

            return inventoryItem?.Quantity ?? 0;
        }

        public async Task<AddRandomPackResponseDTO> AddRandomCardPackAsync(string userId)
        {
  
            var pack = await context.CardPacks
                .Where(cp => cp.IsAvailable)
                .OrderBy(cp => EF.Functions.Random())
                .FirstOrDefaultAsync();

            if (pack == null)
            {
                return new AddRandomPackResponseDTO { isSuccess = false, AwardedPack = null };
            }

 
            var existing = await context.UserInventories
                .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == pack.Id);

            if (existing != null)
            {
                existing.Quantity += 1;
            }
            else
            {
                existing = new UserInventory
                {
                    UserId = userId,
                    CardPackId = pack.Id,
                    Quantity = 1
                };
                context.UserInventories.Add(existing);
            }

            await context.SaveChangesAsync();


            return new AddRandomPackResponseDTO
            {
                isSuccess = true,
                AwardedPack = pack
            };
        }
    }
}