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

    public class UpgradePurchaseResultDTO
    {
        public bool Owned { get; set; }
        public string? Message { get; set; }
        public long? NewCoinBalance { get; set; }
        public long? NewGoldPerClick { get; set; }
        public int? NewProgressPerClick { get; set; }
    }

    public class AdminUpgradeRequest
    {
        public string Name { get; set; } = string.Empty;
        public long Cost { get; set; }
        public int Impact { get; set; }
        public string Update { get; set; } = "Gold";
    }

    public class PurchaseRequest
    {
        public int UpgradeId { get; set; }
    }

    public class PurchaseResponse
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public long? NewCoinBalance { get; set; }
        public long? NewGoldPerClick { get; set; }
        public int? NewProgressPerClick { get; set; }
    }
}
