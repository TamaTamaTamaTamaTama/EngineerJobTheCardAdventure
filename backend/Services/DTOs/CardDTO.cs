using backend.Models;

namespace backend.DTOs
{
    public class AllCardsDTO
    {
        public List<Card> Cards { get; set; } = new List<Models.Card>();
    }

    public class OwnedCardDTO
    {
    public Card Card { get; set; }
    public int Quantity { get; set; }
    }

    public class RaritiesDTO
    {
        public List<Models.Rarity> Rarities { get; set; } = new List<Models.Rarity>();
    }
    
}