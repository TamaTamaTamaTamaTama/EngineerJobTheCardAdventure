using Microsoft.AspNetCore.Mvc;
using backend.Interfaces;
using backend.DTOs;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KeywordController: ControllerBase
    {
        private readonly ILogger<KeywordController> _logger;
        private readonly IKeywordService _keywordService;

        public KeywordController(ILogger<KeywordController> logger, IKeywordService keywordService)
        {
            _logger = logger;
            _keywordService = keywordService;
        }

        [HttpGet]
        public async Task<ActionResult<KeywordListDTO>> GetAllKeywords()
        {
            var keywords = await _keywordService.GetAllKeywordsAsync();
            if(keywords == null)
            {
                _logger.LogWarning("No keywords found");
                return NotFound(new {error="Keywords not found"});
            }
        return Ok(keywords);
        }
    }
}