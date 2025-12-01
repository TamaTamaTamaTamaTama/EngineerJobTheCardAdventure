using backend.Models;

namespace backend.DTOs
{
    public class UpgradeEntryDTO
    {
        public Upgrades Upgrade { get; set; } = null!;
        public bool IsOwned { get; set; }
    }

    public class AllUpgradesDTO
    {
        public List<UpgradeEntryDTO> Upgrades { get; set; } = new List<UpgradeEntryDTO>();
    }
}