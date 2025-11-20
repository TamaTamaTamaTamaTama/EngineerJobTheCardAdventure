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
        public List<Rarity> Rarities { get; set; } = new List<Rarity>();
    }
    

    public class CardOperationResultDTO
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public int NewBalance { get; set; }

        public int CardId { get; set; }

        public int QuantityChange { get; set; }
    }

}