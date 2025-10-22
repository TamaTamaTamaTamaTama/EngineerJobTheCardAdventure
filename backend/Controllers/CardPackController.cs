using Microsoft.AspNetCore.Mvc;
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

        [HttpGet]
        public async Task<ActionResult<List<CardPack>>> GetAllCardPacks()
        {
            var cardPacks = await _cardPackService.GetAllCardPacksAsync();
            return Ok(cardPacks);
        }

        [HttpGet("available")]
        public async Task<ActionResult<List<CardPack>>> GetAvailableCardPacks()
        {
            var cardPacks = await _cardPackService.GetAvailableCardPacks();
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
            return Ok(cardPack);
        }

        [HttpPost]
        public async Task<ActionResult<CardPack>> CreateCardPack(CardPack cardPack)
        {
            var created = await _cardPackService.CreateCardPackAsync(cardPack);
            return CreatedAtAction(nameof(GetCardPack), new { id = created.Id }, created);
        }


    [HttpDelete("{id:int}")]
    public async Task<ActionResult> DeleteCardPack(int id)
        {
            var result = await _cardPackService.DeleteCardPackAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<CardPack>> UpdateCardPack(int id, CardPack cardPack)
        {
            var updated = await _cardPackService.UpdateCardPackAsync(id, cardPack);
            if (updated == null)
            {
                return NotFound();
            }
            return Ok(updated);
        }


    }
}