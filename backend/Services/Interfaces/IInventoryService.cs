using backend.Models;
using backend.DTOs;

namespace backend.Services.Interfaces
{
    public interface IInventoryService
    {
        Task<List<UserInventoryDTO>> GetUserInventoryAsync(string userId);
        Task<UserInventory?> AddCardPackToUserAsync(string userId, int cardPackId, int quantity = 1);
        Task<bool> RemoveCardPackFromUserAsync(string userId, int cardPackId, int quantity = 1);
        Task<PurchaseResultDTO?> PurchaseCardPackAsync(string userId, int cardPackId, int quantity = 1);
        Task<int> GetCardPackQuantityAsync(string userId, int cardPackId);
        Task<AddRandomPackResponseDTO> AddRandomCardPackAsync(string userId);
    }
}