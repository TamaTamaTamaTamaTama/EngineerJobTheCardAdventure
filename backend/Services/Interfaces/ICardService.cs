using backend.DTOs;
using backend.Models;

namespace backend.Services.Interfaces
{
    public interface ICardService
    {
        Task<List<Card>> GetAllCardsAsync();
        Task<Card?> GetCardByIdAsync(int id);
        Task<Card> CreateCardAsync(CardCreateDto dto);
        Task<Card?> UpdateCardAsync(int id, CardUpdateDto dto);
        Task<bool> DeleteCardAsync(int id);
        Task<PagedResult<Card>> GetCardsAsync(CardQueryParameters queryParameters);
        Task<List<OwnedCardDTO>> GetAllCardsOwned(string userId);
        Task<List<Card>> GetCardsByTribeAsync(int tribeId);
        Task<List<Card>> GetCardsByRarityAsync(int rarityId);
        Task<List<Card>> GetCardsByCardPackAsync(int cardPackId);
        Task<List<Rarity>> GetAllRaritiesAsync();
        Task<List<Tribe>> GetAllTribesAsync();
        Task<CardOperationResultDTO> CraftCardAsync(string userId, int cardId, int quantity);
        Task<CardOperationResultDTO> DisenchantCardGoldAsync(string userId, int cardId, int quantity);
        Task<CardOperationResultDTO> DisenchantCardDustAsync(string userId, int cardId, int quantity);
    }
}