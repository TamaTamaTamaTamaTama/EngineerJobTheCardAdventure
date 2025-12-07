using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using backend.Models;
using backend.Services.Interfaces;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CardPackController : ControllerBase
    {
        private readonly ICardPackService _cardPackService;

        public CardPackController(ICardPackService cardPackService)
        {
            _cardPackService = cardPackService;
        }

        private string NormalizeImagePath(string? p)
        {

            const string fallback = "/Images/CardPackCovers/placeholder.jpg";
            if (string.IsNullOrWhiteSpace(p)) return fallback;

            var s = p.Replace('\\', '/').Trim();


            while (s.StartsWith("../") || s.StartsWith("..\\"))
            {
                s = s.Substring(3);
            }


            s = s.TrimStart('/');


            if (s.Contains("..")) return fallback;


            var lower = s.ToLowerInvariant();
            if (!s.Contains('/') && (lower.EndsWith(".jpg") || lower.EndsWith(".jpeg") || lower.EndsWith(".png") || lower.EndsWith(".webp") || lower.EndsWith(".gif") || lower.EndsWith(".svg")))
            {
                return $"/Images/CardPackCovers/{s}";
            }


            if (s.StartsWith("Images/", StringComparison.OrdinalIgnoreCase))
            {
                return "/" + s;
            }


            if (s.StartsWith("CardPackCovers/", StringComparison.OrdinalIgnoreCase))
            {
                return "/Images/" + s;
            }


            return fallback;
        }

        [HttpGet]
        public async Task<ActionResult<List<CardPack>>> GetAllCardPacks()
        {
            var cardPacks = await _cardPackService.GetAllCardPacksAsync();

            foreach (var cp in cardPacks)
            {
                cp.ImagePath = NormalizeImagePath(cp.ImagePath);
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
                cp.ImagePath = NormalizeImagePath(cp.ImagePath);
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
            cardPack.ImagePath = NormalizeImagePath(cardPack.ImagePath);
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

            cardPack.ImagePath = NormalizeImagePath(cardPack.ImagePath);
            return Ok(cardPack);
        }

        [HttpGet("details/{packId:int}")]
        public async Task<ActionResult<CardPackDetailsDTO>> GetCardPackDetails(int packId)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            var details = await _cardPackService.GetCardPackDetailsAsync(userId, packId);
            if (details == null) return NotFound();

            if (details.Pack != null)
            {
                details.Pack.ImagePath = NormalizeImagePath(details.Pack.ImagePath);
            }

            return Ok(details);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CardPack>> CreateCardPack(CardPack cardPack)
        {
            var created = await _cardPackService.CreateCardPackAsync(cardPack);

            created.ImagePath = NormalizeImagePath(created.ImagePath);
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
            updated.ImagePath = NormalizeImagePath(updated.ImagePath);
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
        public async Task<ActionResult<PackRarityProbabilities>> UpsertProbabilities(int packId, PackRarityProbabilities probs)
        {
            var res = await _cardPackService.UpsertPackProbabilitiesAsync(packId, probs);
            if (res == null) return NotFound();
            return Ok(res);
        }


        [HttpPost("open/{packId:int}")]
        public async Task<ActionResult<OpenedCardPackDTO>> OpenCardPack(int packId)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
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


    }
}