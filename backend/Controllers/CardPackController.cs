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
            Console.WriteLine($"[GetCardPackDetails] packId={packId}, userId={userId ?? "null"}");
            if (userId == null) return Unauthorized();  

            var details = await _cardPackService.GetCardPackDetailsAsync(userId, packId);
            Console.WriteLine($"[GetCardPackDetails] details is null={details == null}");
            if (details == null) return NotFound();

            Console.WriteLine($"[GetCardPackDetails] probabilities is null={details.Probabilities == null}");
            if (details.Probabilities != null)
            {
                Console.WriteLine($"[GetCardPackDetails] Common={details.Probabilities.CommonPercentage}, Rare={details.Probabilities.RarePercentage}");
            }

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
            Console.WriteLine($"[UpsertProbabilities] packId={packId}, probs is null={probs == null}");
            if (probs != null)
            {
                Console.WriteLine($"[UpsertProbabilities] Common={probs.CommonPercentage}, Rare={probs.RarePercentage}, Epic={probs.EpicPercentage}, Legendary={probs.LegendaryPercentage}, Exalted={probs.ExaltedPercentage}");
            }
            
            if (probs == null) return BadRequest(new { message = "Probabilities data is null" });
            
            var res = await _cardPackService.UpsertPackProbabilitiesAsync(packId, probs);
            Console.WriteLine($"[UpsertProbabilities] Result is null={res == null}");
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

                var storedKey = Path.GetFileName(pack.ImagePath ?? string.Empty);
                if (string.IsNullOrWhiteSpace(storedKey)) storedKey = $"pack-{id}";

                var result = await _imageService.ProcessAndSavePackCoverAsync(id, file, _env.ContentRootPath, storedKey);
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