using backend.Models;

namespace backend.DTOs
{
    public class PurchaseCardPackRequest
    {
        public int PackId { get; set; }
        public int Quantity { get; set; } = 1;
    }

    public class PurchaseCardPackResponse
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public long? NewCoinBalance { get; set; }
        public UserInventory? Inventory { get; set; }
    }
}
