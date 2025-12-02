using backend.Models;

namespace backend.Services.Interfaces
{
    public interface ICardPackService
    {
        Task<List<CardPack>> GetAllCardPacksAsync();
        Task<CardPack?> GetCardPackByIdAsync(int id);
        Task<CardPack> CreateCardPackAsync(CardPack cardPack);
        Task<bool> DeleteCardPackAsync(int id);
        Task<CardPack?> UpdateCardPackAsync(int id, CardPack cardPack);
        Task<List<CardPack>> GetAvailableCardPacks();
        Task<List<Card>> GetCardPoolForPackAsync(int packId);
        Task<CardPackDetailsDTO?> GetCardPackDetailsAsync(string? userId, int packId);
        Task<OpenedCardPackDTO> OpenPackAsync(string userId, int packId);
        Task<CardPack> GetRandomCardPackAsync();
    }
}