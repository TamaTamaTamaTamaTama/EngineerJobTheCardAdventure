using backend.DTOs;

namespace backend.Interfaces
{
    public interface IKeywordService
    {
        Task<KeywordListDTO> GetAllKeywordsAsync();
    }
}