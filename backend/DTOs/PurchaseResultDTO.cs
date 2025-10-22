namespace backend.DTOs
{
    public class PurchaseResultDTO
    {
        public backend.Models.UserInventory? Inventory { get; set; }
        public long? NewCoinBalance { get; set; }
        public string? Message { get; set; }
    }
}
