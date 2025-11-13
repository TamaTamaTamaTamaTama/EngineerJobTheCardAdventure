using backend.Data;
using backend.Models;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class CardService : ICardService
    {   
        private readonly AppDbContext _context;


        public CardService(AppDbContext context)
        {
            _context = context;
        } 
        
        public async Task<List<Card>> GetAllCardsAsync()
        {
            return await _context.Cards
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync(); 
        }

        public Task<List<Card>> GetAllCardsOwned(string userId)
        {
            throw new NotImplementedException();
        }

        public Task<List<Card>> GetCardsByRarityAsync(int rarityId)
        {
            throw new NotImplementedException();
        }

        public Task<List<Card>> GetCardsByTribeAsync(int tribeId)
        {
            throw new NotImplementedException();
        }
    }
}