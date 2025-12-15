using backend.Models;

namespace backend.DTOs
{
    public class KeywordListDTO
    {
        public List<Keyword> Keywords { get; set; } = new List<Keyword>();
    }
}