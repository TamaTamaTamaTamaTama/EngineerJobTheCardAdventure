using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using Microsoft.AspNetCore.Authorization;
using backend.Interfaces;
using backend.Helpers;
namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CardController : ControllerBase
    {
        private readonly ICardService _cardService;
        private readonly IWebHostEnvironment _env;
        private readonly ILogger<CardController> _logger;
        private readonly IImageService _imageService;

        public CardController(ICardService cardService, IWebHostEnvironment env, ILogger<CardController> logger, IImageService imageService)
        {
            _cardService = cardService;
            _env = env;
            _logger = logger;
            _imageService = imageService;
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

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetCard(int id)
        {
            var card = await _cardService.GetCardByIdAsync(id);
            if (card == null) return NotFound();
            card.ImagePath = ImagePathHelper.Normalize(card.ImagePath, "CardsSplashArt", "/Images/CardsSplashArt/placeholder.jpg");
            return Ok(card);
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
            var userId = User.GetUserId();
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _cardService.CraftCardAsync(userId, cardId, quantity);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCard([FromBody] DTOs.CardCreateDto dto)
        {
            if (dto == null) return BadRequest();
            var created = await _cardService.CreateCardAsync(dto);
            created.ImagePath = ImagePathHelper.Normalize(created.ImagePath, "CardsSplashArt", "/Images/CardsSplashArt/placeholder.jpg");
            return CreatedAtAction(nameof(GetCard), new { id = created.Id }, created);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCard(int id, [FromBody] DTOs.CardUpdateDto dto)
        {
            var updated = await _cardService.UpdateCardAsync(id, dto);
            if (updated == null) return NotFound();
            updated.ImagePath = ImagePathHelper.Normalize(updated.ImagePath, "CardsSplashArt", "/Images/CardsSplashArt/placeholder.jpg");
            return Ok(updated);
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCard(int id)
        {
            var ok = await _cardService.DeleteCardAsync(id);
            if (!ok) return NotFound();
            return NoContent();
        }

        [HttpPost("{id:int}/image")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UploadCardImage(int id, IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest(new { message = "No file uploaded" });
            try
            {
                var card = await _cardService.GetCardByIdAsync(id);
                if (card == null) return NotFound();

                var storedKey = Path.GetFileName(card.ImagePath ?? string.Empty);
                if (string.IsNullOrWhiteSpace(storedKey)) storedKey = $"card-{id}";

                var result = await _imageService.ProcessAndSaveCardImageAsync(id, file, _env.ContentRootPath, storedKey);
                if (!result.Success)
                {
                    if (result.Message != null && result.Message.Contains("already exists"))
                        return Conflict(new { message = result.Message });
                    return BadRequest(new { message = result.Message });
                }

                var updated = await _cardService.UpdateCardAsync(id, new CardUpdateDto { ImagePath = result.StoredKey });
                if (updated == null) return NotFound();

                return Ok(new { imagePath = result.NormalizedPath });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to save file", detail = ex.Message });
            }
        }

        [HttpPost("disenchant/gold/{cardId}/{quantity}")]
        [Authorize]
        public async Task<IActionResult> DisenchantGold(int cardId, int quantity)
        {
            var userId = User.GetUserId();
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _cardService.DisenchantCardGoldAsync(userId, cardId, quantity);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("disenchant/dust/{cardId}/{quantity}")]
        [Authorize]
        public async Task<IActionResult> DisenchantDust(int cardId, int quantity)
        {
            var userId = User.GetUserId();
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var result = await _cardService.DisenchantCardDustAsync(userId, cardId, quantity);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

    }
}
