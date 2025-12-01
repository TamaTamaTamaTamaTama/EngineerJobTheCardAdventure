using Microsoft.AspNetCore.Mvc;
using backend.Services.Interfaces;
using backend.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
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

        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] CardQueryParameters query)
        {
            var cards = await _cardService.GetCardsAsync(query);
            return Ok(cards);
        }

        [HttpGet("tribes")]
        public async Task<IActionResult> GetAllTribes()
        {
            var tribes = await _cardService.GetAllTribesAsync();
            return Ok(tribes);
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

        
        [HttpPost("craft/{cardId}/{quantity}")]
        [Authorize]
        public async Task<IActionResult> Craft(int cardId, int quantity)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _cardService.CraftCardAsync(userId, cardId, quantity);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("disenchant/gold/{cardId}/{quantity}")]
        [Authorize]
        public async Task<IActionResult> DisenchantGold(int cardId, int quantity)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _cardService.DisenchantCardGoldAsync(userId, cardId, quantity);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("disenchant/dust/{cardId}/{quantity}")]
        [Authorize]
        public async Task<IActionResult> DisenchantDust(int cardId, int quantity)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _cardService.DisenchantCardDustAsync(userId, cardId, quantity);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

    }
}