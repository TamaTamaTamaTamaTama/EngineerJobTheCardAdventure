using backend.DTOs;
using backend.Models;

namespace backend.Services.Interfaces
{
    public interface ICardService
    {
        Task<List<Card>> GetAllCardsAsync();
        Task<List<OwnedCardDTO>> GetAllCardsOwned(string userId);
        Task<List<Card>> GetCardsByTribeAsync(int tribeId);
        Task<List<Card>> GetCardsByRarityAsync(int rarityId);
        Task<List<Card>> GetCardsByCardPackAsync(int cardPackId);
        Task<List<Rarity>> GetAllRaritiesAsync();
    }
}