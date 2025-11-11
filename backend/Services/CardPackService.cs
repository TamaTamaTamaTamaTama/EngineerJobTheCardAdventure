using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;
using backend.Services.Interfaces;

namespace backend.Services
{
    public class CardPackService : ICardPackService
    {
        private readonly AppDbContext _context;

        public CardPackService(AppDbContext context)
        {
            _context = context;
        }

       public async Task<List<Card>> GetCardPoolForPackAsync(int packId)
        {
            return await _context.Cards
                .Where(c => c.CardPackId == packId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<CardPack>> GetAllCardPacksAsync()
        {
            return await _context.CardPacks.ToListAsync();
        }

        public async Task<List<CardPack>> GetAvailableCardPacks()
        {
            return await _context.CardPacks
                .Where(cp => cp.IsAvailable)
                .ToListAsync();
        }

        public async Task<CardPack?> GetCardPackByIdAsync(int id)
        {
            return await _context.CardPacks.FindAsync(id);
        }

        public async Task<CardPack> CreateCardPackAsync(CardPack cardPack)
        {
            _context.CardPacks.Add(cardPack);
            await _context.SaveChangesAsync();
            return cardPack;
        }

        public async Task<bool> DeleteCardPackAsync(int id)
        {
            var cardPack = await _context.CardPacks.FindAsync(id);
            if (cardPack == null)
            {
                return false;
            }

            _context.CardPacks.Remove(cardPack);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<CardPack?> UpdateCardPackAsync(int id, CardPack cardPack)
        {
            var existingCardPack = await _context.CardPacks.FindAsync(id);
            if (existingCardPack == null)
            {
                return null;
            }

            existingCardPack.Name = cardPack.Name;
            existingCardPack.Price = cardPack.Price;
            existingCardPack.CardsInside = cardPack.CardsInside;
            existingCardPack.IsAvailable = cardPack.IsAvailable;
        
            existingCardPack.ImagePath = cardPack.ImagePath;

            await _context.SaveChangesAsync();
            return existingCardPack;
        }
    }
}