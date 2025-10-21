using backend.Models;

namespace backend.DTOs
{
    public class UserInventoryDTO
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public int CardPackId { get; set; }
        public CardPack CardPack { get; set; } = null!;
        public int Quantity { get; set; }
    }
}