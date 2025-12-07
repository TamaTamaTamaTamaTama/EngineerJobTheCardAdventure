using backend.Models;
using backend.DTOs;


namespace backend.Services.Interfaces
{
    public interface IUpgradeService
    {
        Task<AllUpgradesDTO> GetAllUpgradesAsync(string? userId = null);

        Task<UpgradePurchaseResultDTO?> PurchaseUpgradeAsync(string userId, int upgradeId);

    }
}