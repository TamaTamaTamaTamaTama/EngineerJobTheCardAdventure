using backend.Data;
using backend.DTOs;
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
                .OrderByDescending(c => c.RarityId)
                .ToListAsync(); 
        }

    public async Task<List<OwnedCardDTO>> GetAllCardsOwned(string userId)
    {
        return await _context.UserCollections
            .Where(uc => uc.UserId == userId)
            .Select(uc => new OwnedCardDTO
            {
                Card = uc.Card,
                Quantity = uc.Quantity
            })
            .OrderByDescending(uc => uc.Card.RarityId)
            .ToListAsync();
    }

        public async Task<List<Card>> GetCardsByCardPackAsync(int cardPackId)
        {
            return await _context.Cards
                .Where(c => c.CardPackId == cardPackId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<Card>> GetCardsByRarityAsync(int rarityId)
        {
            return await _context.Cards
                .Where(c => c.RarityId == rarityId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<Card>> GetCardsByTribeAsync(int tribeId)
        {
            return await _context.Cards
                .Where(c => c.TribeId == tribeId)
                .Include(c => c.Rarity)
                .Include(c => c.Tribe)
                .ToListAsync();
        }

        public async Task<List<Rarity>> GetAllRaritiesAsync()
        {
            return await _context.Rarities
                .OrderBy(r => r.Id)
                .ToListAsync();
        }
    }
}