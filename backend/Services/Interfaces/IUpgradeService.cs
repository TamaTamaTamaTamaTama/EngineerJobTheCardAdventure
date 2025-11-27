using backend.Models;
using backend.DTOs;


namespace backend.Services.Interfaces
{
    public interface IUpgradeService
    {
        Task<AllUpgradesDTO> GetAllUpgradesAsync();
    }
}