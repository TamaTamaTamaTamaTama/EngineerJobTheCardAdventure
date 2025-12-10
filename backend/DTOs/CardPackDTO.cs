using backend.Models;

public class CardPoolDTO
{
    public int PackId { get; set; }
    public List<Card> Cards { get; set; } = new List<Card>();
}

public class OpenedCardPackDTO
{
    public int PackId { get; set; }
    public List<OpenedCardDTO> ObtainedCards { get; set; } = new List<OpenedCardDTO>();
    public int RemainingPacks { get; set; }

    public Dictionary<string, int> UpdatedPityTimers { get; set; } = new Dictionary<string, int>();

}

public class OpenedCardDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string FlavorText { get; set; } = string.Empty;
    public int Attack { get; set; }
    public int Health { get; set; }
    public int ManaCost { get; set; }
    public int RarityId { get; set; }
    public Rarity? Rarity { get; set; }
    public int? TribeId { get; set; }
    public Tribe? Tribe { get; set; }
    public string ImagePath { get; set; } = string.Empty;
}

public class CardPackDetailsDTO
{
    public CardPack? Pack { get; set; }
    public PackRarityProbabilities? Probabilities { get; set; }
    public Dictionary<string, int> PityCounters { get; set; } = new Dictionary<string, int>();
}

