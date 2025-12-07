using backend.Models;
using backend.DTOs;


namespace backend.Services.Interfaces
{
    public interface IUpgradeService
    {
        Task<AllUpgradesDTO> GetAllUpgradesAsync(string? userId = null);

        Task<UpgradePurchaseResultDTO?> PurchaseUpgradeAsync(string userId, int upgradeId);
        
        Task<Upgrades> CreateUpgradeAsync(Upgrades upgrade);

        Task<Upgrades?> UpdateUpgradeAsync(int id, Upgrades upgrade);

        Task<bool> DeleteUpgradeAsync(int id);

        Task<Upgrades?> GetUpgradeByIdAsync(int id);

    }
}