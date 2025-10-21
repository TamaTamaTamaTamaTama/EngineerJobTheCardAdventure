using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Services.Interfaces;
using backend.DTOs;
namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _inventoryService;

        public InventoryController(IInventoryService inventoryService)
        {
            _inventoryService = inventoryService;
        }

       [HttpGet("{userId}")]
       public async Task<ActionResult<List<UserInventoryDTO>>> GetUserInventory(string userId)
       {
           var inventory = await _inventoryService.GetUserInventoryAsync(userId);
           return Ok(inventory);
       }

        [HttpPost("{userId}/add/{cardPackId}")]
        public async Task<ActionResult<UserInventory>> AddCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var result = await _inventoryService.AddCardPackToUserAsync(userId, cardPackId, quantity);
            if (result == null) return BadRequest("Failed to add card pack");
            return Ok(result);
        }

        [HttpPost("{userId}/remove/{cardPackId}")]
        public async Task<ActionResult> RemoveCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var result = await _inventoryService.RemoveCardPackFromUserAsync(userId, cardPackId, quantity);
            if (!result) return BadRequest("Failed to remove card pack");
            return Ok("Card pack removed successfully");
        }

        [HttpPost("{userId}/purchase/{cardPackId}")]
        public async Task<ActionResult<UserInventory>> PurchaseCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var result = await _inventoryService.PurchaseCardPackAsync(userId, cardPackId, quantity);
            if (result == null) return BadRequest("Purchase failed");
            return Ok(result);
        }

        [HttpGet("{userId}/quantity/{cardPackId}")]
        public async Task<ActionResult<int>> GetCardPackQuantity(string userId, int cardPackId)
        {
            var quantity = await _inventoryService.GetCardPackQuantityAsync(userId, cardPackId);
            return Ok(quantity);
        }
    }
}