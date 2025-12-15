using backend.Data;
using backend.DTOs;
using backend.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class KeywordService : IKeywordService
    {
         private readonly AppDbContext _context;

         
        public KeywordService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<KeywordListDTO> GetAllKeywordsAsync()
        {
            var keywords = await _context.Keywords.ToListAsync();
            return new KeywordListDTO { Keywords = keywords };
        }
    }
}