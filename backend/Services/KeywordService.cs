using backend.Data;
using backend.DTOs;
using backend.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class KeywordService(AppDbContext context) : IKeywordService
    {
        public async Task<KeywordListDTO> GetAllKeywordsAsync()
        {
            var keywords = await context.Keywords.ToListAsync();
            return new KeywordListDTO { Keywords = keywords };
        }
    }
}