using backend.Models;

public class CardPoolDTO
{
    public int PackId { get; set; }
    public List<Card> Cards { get; set; } = new List<Card>();
}