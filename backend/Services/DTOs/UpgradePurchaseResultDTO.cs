namespace backend.DTOs
{
    public class UpgradePurchaseResultDTO
    {
        public bool Owned { get; set; }
        public long? NewCoinBalance { get; set; }
        public long? NewGoldPerClick { get; set; }
        public int? NewProgressPerClick { get; set; }
        public string? Message { get; set; }
    }
}
