using backend.Models;

public class CardPoolDTO
{
    public int PackId { get; set; }
    public List<Card> Cards { get; set; } = new List<Card>();
}

public class OpenedCardPackDTO
{
    public int PackId { get; set; }
    public List<Card> ObtainedCards { get; set; } = new List<Card>();
    public int RemainingPacks { get; set; }

    public Dictionary<string, int> UpdatedPityTimers { get; set; } = new Dictionary<string, int>();

}

public class CardPackDetailsDTO
{
    public CardPack? Pack { get; set; }
    public PackRarityProbabilities? Probabilities { get; set; }
    public Dictionary<string, int> PityCounters { get; set; } = new Dictionary<string, int>();
}

