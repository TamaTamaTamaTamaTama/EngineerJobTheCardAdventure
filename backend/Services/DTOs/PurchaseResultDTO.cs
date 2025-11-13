namespace backend.DTOs
{
    public class PurchaseResultDTO
    {
        public Models.UserInventory? Inventory { get; set; }
        public long? NewCoinBalance { get; set; }
        public string? Message { get; set; }
    }
}
