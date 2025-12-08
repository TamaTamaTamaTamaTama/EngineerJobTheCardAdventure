using backend.Models;
using backend.DTOs;


namespace backend.Interfaces
{
    public interface IUpgradeService
    {
        Task<AllUpgradesDTO> GetAllUpgradesAsync(string? userId = null);

        Task<UpgradePurchaseResultDTO?> PurchaseUpgradeAsync(string userId, int upgradeId);
        
        Task<Upgrades> CreateUpgradeAsync(AdminUpgradeRequest request);

        Task<Upgrades?> UpdateUpgradeAsync(int id, AdminUpgradeRequest request);

        Task<bool> DeleteUpgradeAsync(int id);

        Task<Upgrades?> GetUpgradeByIdAsync(int id);

    }
}