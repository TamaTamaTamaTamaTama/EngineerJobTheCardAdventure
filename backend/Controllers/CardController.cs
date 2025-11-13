using Microsoft.AspNetCore.Mvc;
using backend.Services.Interfaces;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CardController : ControllerBase
    {
        private readonly ICardService _cardService;

        public CardController(ICardService cardService)
        {
            _cardService = cardService;
        }


        [HttpGet("all")]
        public async Task<IActionResult> GetAllCards()
        {
            var cards = await _cardService.GetAllCardsAsync();
            return Ok(cards);
        }

        [HttpGet("owned/{userId}")]
        public async Task<IActionResult> GetCardsOwned(string userId)
        {
            var cards = await _cardService.GetAllCardsOwned(userId);
            return Ok(cards);
        }

        [HttpGet("rarities")]
        public async Task<IActionResult> GetAllRarities()
        {
            var rarities = await _cardService.GetAllRaritiesAsync();
            return Ok(rarities);
        }
    }
}