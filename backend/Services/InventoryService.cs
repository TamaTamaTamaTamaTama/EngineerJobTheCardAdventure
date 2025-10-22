using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly AppDbContext _context;

        public InventoryService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<UserInventoryDTO>> GetUserInventoryAsync(string userId)
        {
            return await _context.UserInventories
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
        }

        public async Task<UserInventory?> AddCardPackToUserAsync(string userId, int cardPackId, int quantity = 1)
        {
            var user = await _context.Users.FindAsync(userId);
            var cardPack = await _context.CardPacks.FindAsync(cardPackId);

            if (user == null || cardPack == null)
                return null;

            var existingItem = await _context.UserInventories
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
                _context.UserInventories.Add(existingItem);
            }

            await _context.SaveChangesAsync();
            return await _context.UserInventories
                .Include(ui => ui.CardPack)
                .FirstOrDefaultAsync(ui => ui.Id == existingItem.Id);
        }

        public async Task<bool> RemoveCardPackFromUserAsync(string userId, int cardPackId, int quantity = 1)
        {
            var inventoryItem = await _context.UserInventories
                .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == cardPackId);

            if (inventoryItem == null || inventoryItem.Quantity < quantity)
                return false;

            inventoryItem.Quantity -= quantity;

            if (inventoryItem.Quantity <= 0)
                _context.UserInventories.Remove(inventoryItem);

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<backend.DTOs.PurchaseResultDTO?> PurchaseCardPackAsync(string userId, int cardPackId, int quantity = 1)
        {
            if (quantity <= 0)
            {
                return null;
            }            
            var user = await _context.Users.FindAsync(userId);
            var cardPack = await _context.CardPacks.FindAsync(cardPackId);

            if (user == null || cardPack == null || !cardPack.IsAvailable)
                return null;

          
            var price = cardPack.Price;
            var totalCost = price * quantity;

            if (user.TotalCoins < totalCost)
                return null;

            user.TotalCoins -= totalCost;
            await _context.SaveChangesAsync();

            var inventory = await AddCardPackToUserAsync(userId, cardPackId, quantity);

            return new backend.DTOs.PurchaseResultDTO
            {
                Inventory = inventory,
                NewCoinBalance = user.TotalCoins,
                Message = "Purchase successful"
            };
        }

        public async Task<int> GetCardPackQuantityAsync(string userId, int cardPackId)
        {
            var inventoryItem = await _context.UserInventories
                .FirstOrDefaultAsync(ui => ui.UserId == userId && ui.CardPackId == cardPackId);

            return inventoryItem?.Quantity ?? 0;
        }
    }
}