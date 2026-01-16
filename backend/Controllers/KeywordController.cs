using Microsoft.AspNetCore.Mvc;
using backend.Interfaces;
using backend.DTOs;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KeywordController(IKeywordService keywordService) : ControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<KeywordListDTO>> GetAllKeywords()
        {
            var keywords = await keywordService.GetAllKeywordsAsync();
            if(keywords == null)
            {
                return NotFound(new {error="Keywords not found"});
            }
        return Ok(keywords);
        }
    }
}