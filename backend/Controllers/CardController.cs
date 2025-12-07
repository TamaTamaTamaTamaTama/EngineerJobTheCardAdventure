using Microsoft.AspNetCore.Mvc;
using backend.Services.Interfaces;
using backend.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;
using SixLabors.ImageSharp.Formats.Jpeg;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CardController : ControllerBase
    {
        private readonly ICardService _cardService;
        private readonly IWebHostEnvironment _env;
        private readonly ILogger<CardController> _logger;

        public CardController(ICardService cardService, IWebHostEnvironment env, ILogger<CardController> logger)
        {
            _cardService = cardService;
            _env = env;
            _logger = logger;
        }

        private string NormalizeImagePath(string? p)
        {
            const string fallback = "/Images/CardsSplashArt/placeholder.jpg";
            if (string.IsNullOrWhiteSpace(p)) return fallback;

            var s = p.Replace('\\', '/').Trim();
            while (s.StartsWith("../") || s.StartsWith("..\\")) s = s.Substring(3);
            s = s.TrimStart('/');
            if (s.Contains("..")) return fallback;
            if (!s.Contains('/'))
            {
                if (s.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase) || s.EndsWith(".png", StringComparison.OrdinalIgnoreCase) || s.EndsWith(".webp", StringComparison.OrdinalIgnoreCase) || s.EndsWith(".gif", StringComparison.OrdinalIgnoreCase))
                {
                    return $"/Images/CardsSplashArt/{s}";
                }
                
                return $"/Images/CardsSplashArt/{s}.jpg";
            }
            if (s.StartsWith("Images/", StringComparison.OrdinalIgnoreCase)) return "/" + s;
            if (s.StartsWith("CardsSplashArt/", StringComparison.OrdinalIgnoreCase)) return "/Images/" + s;
            return fallback;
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
            card.ImagePath = NormalizeImagePath(card.ImagePath);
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
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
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
            created.ImagePath = NormalizeImagePath(created.ImagePath);
            return CreatedAtAction(nameof(GetCard), new { id = created.Id }, created);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCard(int id, [FromBody] DTOs.CardUpdateDto dto)
        {
            var updated = await _cardService.UpdateCardAsync(id, dto);
            if (updated == null) return NotFound();
            updated.ImagePath = NormalizeImagePath(updated.ImagePath);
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

            var imagesRoot = Path.Combine(_env.ContentRootPath, "Images", "CardsSplashArt");
            try
            {
                if (!Directory.Exists(imagesRoot)) Directory.CreateDirectory(imagesRoot);

                var card = await _cardService.GetCardByIdAsync(id);
                if (card == null) return NotFound();

                
                var storedKey = Path.GetFileName(card.ImagePath ?? string.Empty);
                if (string.IsNullOrWhiteSpace(storedKey))
                {
                    
                    storedKey = $"card-{id}";
                }
                var onDiskFileName = storedKey.EndsWith('.' + "jpg", StringComparison.OrdinalIgnoreCase) ? storedKey : storedKey + ".jpg";
                var filePath = Path.Combine(imagesRoot, onDiskFileName);

                if (System.IO.File.Exists(filePath))
                {
                    _logger?.LogWarning("Upload rejected: file already exists for card {CardId} -> {File}", id, filePath);
                    return Conflict(new { message = "Image file already exists and will not be overwritten" });
                }

                using (var img = await Image.LoadAsync(file.OpenReadStream()))
                {
                    const int ReqW = 1024;
                    const int ReqH = 572;
                    if (img.Width < ReqW || img.Height < ReqH)
                    {
                        return BadRequest(new { message = "Image is too small. Minimum size is 1024x572." });
                    }

                    if (img.Width != ReqW || img.Height != ReqH)
                    {
                        var left = Math.Max(0, (img.Width - ReqW) / 2);
                        var top = Math.Max(0, (img.Height - ReqH) / 2);
                        img.Mutate(x => x.Crop(new Rectangle(left, top, ReqW, ReqH)));
                    }

                    var encoder = new JpegEncoder { Quality = 85 };
                    await img.SaveAsJpegAsync(filePath, encoder);
                }

                    var normalized = NormalizeImagePath(storedKey);

                    var updated = await _cardService.UpdateCardAsync(id, new DTOs.CardUpdateDto { ImagePath = storedKey });
                if (updated == null) return NotFound();

                return Ok(new { imagePath = normalized });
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