using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using backend.Models;
using backend.Interfaces;
using backend.Helpers;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CardPackController : ControllerBase
    {
        private readonly ICardPackService _cardPackService;
        private readonly IImageService _imageService;
        private readonly IWebHostEnvironment _env;

        public CardPackController(ICardPackService cardPackService, IImageService imageService, IWebHostEnvironment env)
        {
            _cardPackService = cardPackService;
            _imageService = imageService;
            _env = env;
        }

        [HttpGet]
        public async Task<ActionResult<List<CardPack>>> GetAllCardPacks()
        {
            var cardPacks = await _cardPackService.GetAllCardPacksAsync();

            foreach (var cp in cardPacks)
            {
                cp.ImagePath = ImagePathHelper.Normalize(cp.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            }
            return Ok(cardPacks);
        }


        [HttpGet("CardPool/{packId:int}")]
        public async Task<ActionResult<CardPoolDTO>> GetCardPool(int packId)
        {
            var cards = await _cardPackService.GetCardPoolForPackAsync(packId);
            if (cards == null || !cards.Any())
            {
                return NotFound();
            }

            var cardPoolDto = new CardPoolDTO
            {
                PackId = packId,
                Cards = cards
            };

            return Ok(cardPoolDto);
        }

        [HttpGet("available")]
        public async Task<ActionResult<List<CardPack>>> GetAvailableCardPacks()
        {
            var cardPacks = await _cardPackService.GetAvailableCardPacks();
            foreach (var cp in cardPacks)
            {
                cp.ImagePath = ImagePathHelper.Normalize(cp.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            }
            return Ok(cardPacks);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<CardPack>> GetCardPack(int id)
        {
            var cardPack = await _cardPackService.GetCardPackByIdAsync(id);
            if (cardPack == null)
            {
                return NotFound();
            }
            cardPack.ImagePath = ImagePathHelper.Normalize(cardPack.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            return Ok(cardPack);
        }

        [HttpGet("by-normalized/{normalizedName}")]
        public async Task<ActionResult<CardPack>> GetCardPackByNormalizedName(string normalizedName)
        {
            if (string.IsNullOrWhiteSpace(normalizedName)) return BadRequest();

            var name = normalizedName.Trim();

            var cardPacks = await _cardPackService.GetAllCardPacksAsync();
            var cardPack = cardPacks.FirstOrDefault(cp => string.Equals(cp.NormalizedName, name, StringComparison.OrdinalIgnoreCase));

            if (cardPack == null) return NotFound();

            cardPack.ImagePath = ImagePathHelper.Normalize(cardPack.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            return Ok(cardPack);
        }

        [HttpGet("details/{packId:int}")]
        public async Task<ActionResult<CardPackDetailsDTO>> GetCardPackDetails(int packId)
        {
            var userId = User.GetUserId();
           
            if (userId == null) return Unauthorized();  

            var details = await _cardPackService.GetCardPackDetailsAsync(userId, packId);
           
            if (details == null) return NotFound();

            if (details.Pack != null)
            {
                details.Pack.ImagePath = ImagePathHelper.Normalize(details.Pack.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            }

            return Ok(details);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CardPack>> CreateCardPack(CardPack cardPack)
        {
            var created = await _cardPackService.CreateCardPackAsync(cardPack);

            created.ImagePath = ImagePathHelper.Normalize(created.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            return CreatedAtAction(nameof(GetCardPack), new { id = created.Id }, created);
        }


        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeleteCardPack(int id)
        {
            var result = await _cardPackService.DeleteCardPackAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CardPack>> UpdateCardPack(int id, CardPack cardPack)
        {
            var updated = await _cardPackService.UpdateCardPackAsync(id, cardPack);
            if (updated == null)
            {
                return NotFound();
            }
            updated.ImagePath = ImagePathHelper.Normalize(updated.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
            return Ok(updated);
        }

        [HttpPost("{packId:int}/cards/{cardId:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> AddCardToPack(int packId, int cardId)
        {
            var ok = await _cardPackService.AddCardToPackAsync(packId, cardId);
            if (!ok) return NotFound();
            return NoContent();
        }

        [HttpDelete("{packId:int}/cards/{cardId:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> RemoveCardFromPack(int packId, int cardId)
        {
            var ok = await _cardPackService.RemoveCardFromPackAsync(packId, cardId);
            if (!ok) return NotFound();
            return NoContent();
        }

        [HttpPut("{packId:int}/probabilities")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<PackRarityProbabilities>> UpsertProbabilities(int packId, [FromBody] PackRarityProbabilities probs)
        {
            if (probs == null) return BadRequest(new { message = "Probabilities data is null" });
            
            var res = await _cardPackService.UpsertPackProbabilitiesAsync(packId, probs);
         
            if (res == null) return NotFound();
            return Ok(res);
        }


        [HttpPost("open/{packId:int}")]
        public async Task<ActionResult<OpenedCardPackDTO>> OpenCardPack(int packId)
        {
            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var openedPack = await _cardPackService.OpenPackAsync(userId, packId);
            if (openedPack == null)
            {
                return NotFound();
            }

            return Ok(openedPack);
        }

        [HttpPost("{id:int}/image")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UploadPackCover(int id, IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest(new { message = "No file uploaded" });
            try
            {
                var pack = await _cardPackService.GetCardPackByIdAsync(id);
                if (pack == null) return NotFound();

                var normalizedName = pack.NormalizedName ?? string.Empty;
                var safeName = Path.GetFileNameWithoutExtension(normalizedName).Trim();
                if (string.IsNullOrWhiteSpace(safeName)) safeName = $"pack-{id}";
                var storedKey = safeName;

                int? sx = null, sy = null, sw = null, sh = null;
                if (Request.Form.ContainsKey("sx") && int.TryParse(Request.Form["sx"].ToString(), out var tsx)) sx = tsx;
                if (Request.Form.ContainsKey("sy") && int.TryParse(Request.Form["sy"].ToString(), out var tsy)) sy = tsy;
                if (Request.Form.ContainsKey("sw") && int.TryParse(Request.Form["sw"].ToString(), out var tsw)) sw = tsw;
                if (Request.Form.ContainsKey("sh") && int.TryParse(Request.Form["sh"].ToString(), out var tsh)) sh = tsh;

                var result = await _imageService.ProcessAndSavePackCoverAsync(id, file, _env.ContentRootPath, storedKey, sx, sy, sw, sh);
                if (!result.Success)
                {
                    if (result.Message != null && result.Message.Contains("already exists"))
                        return Conflict(new { message = result.Message });
                    return BadRequest(new { message = result.Message });
                }

                pack.ImagePath = result.StoredKey;
                var updated = await _cardPackService.UpdateCardPackAsync(id, pack);
                if (updated == null) return NotFound();

                return Ok(new { imagePath = result.NormalizedPath });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to save file", detail = ex.Message });
            }
        }

    }
}