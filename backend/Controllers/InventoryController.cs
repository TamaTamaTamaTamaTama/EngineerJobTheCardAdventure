using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using backend.Helpers;
using backend.Models;
using backend.Interfaces;
using backend.DTOs;
namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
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
           foreach (var item in inventory)
           {
               if (item.CardPack != null)
               {
                   item.CardPack.ImagePath = ImagePathHelper.Normalize(item.CardPack.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
               }
           }
           return Ok(inventory);
       }

        [HttpGet("me")]
        public async Task<ActionResult<List<UserInventoryDTO>>> GetMyInventory()
        {
            var authenticatedUserId = User.GetUserId();
            if (string.IsNullOrEmpty(authenticatedUserId))
            {
                return Unauthorized();
            }
            var inventory = await _inventoryService.GetUserInventoryAsync(authenticatedUserId);
            foreach (var item in inventory)
            {
                if (item.CardPack != null)
                {
                    item.CardPack.ImagePath = ImagePathHelper.Normalize(item.CardPack.ImagePath, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");
                }
            }
            return Ok(inventory);
        }

        [HttpPost("{userId}/add/{cardPackId}")]
        public async Task<ActionResult<UserInventory>> AddCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var authenticatedUserId = User.GetUserId();
            if (string.IsNullOrEmpty(authenticatedUserId))
            {
                return Unauthorized();
            }
            var result = await _inventoryService.AddCardPackToUserAsync(authenticatedUserId, cardPackId, quantity);
            if (result == null) return BadRequest("Failed to add card pack");
            return Ok(result);
        }

        [HttpPost("{userId}/remove/{cardPackId}")]
        public async Task<ActionResult> RemoveCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var authenticatedUserId = User.GetUserId();
            if (string.IsNullOrEmpty(authenticatedUserId))
            {
                return Unauthorized();
            }
            var result = await _inventoryService.RemoveCardPackFromUserAsync(authenticatedUserId, cardPackId, quantity);
            if (!result) return BadRequest("Failed to remove card pack");
            return Ok("Card pack removed successfully");
        }

       
        [HttpPost("purchase")]
        public async Task<ActionResult<PurchaseCardPackResponse>> Purchase([FromBody] PurchaseCardPackRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            if (userIdClaim == null)
            {
                return Unauthorized(new PurchaseCardPackResponse { Success = false, Message = "User not authenticated" });
            }

            var authenticatedUserId = userIdClaim.Value;

            var result = await _inventoryService.PurchaseCardPackAsync(authenticatedUserId, request.PackId, request.Quantity);
            if (result == null) return BadRequest(new PurchaseCardPackResponse { Success = false, Message = "Purchase failed" });

            return Ok(new PurchaseCardPackResponse
            {
                Success = true,
                Inventory = result.Inventory,
                NewCoinBalance = result.NewCoinBalance,
                Message = result.Message
            });
        }

       
        [HttpPost("{userId}/purchase/{cardPackId}")]
        public async Task<ActionResult<UserInventory>> PurchaseCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var authenticatedUserId = User.GetUserId();
            if (string.IsNullOrEmpty(authenticatedUserId))
            {
                return Unauthorized();
            }

            var result = await _inventoryService.PurchaseCardPackAsync(authenticatedUserId, cardPackId, quantity);
            if (result == null)
            {
                return BadRequest("Purchase failed");
            }

            return Ok(result.Inventory);
        }

        [HttpGet("{userId}/quantity/{cardPackId}")]
        public async Task<ActionResult<int>> GetCardPackQuantity(string userId, int cardPackId)
        {
            var authenticatedUserId = User.GetUserId();
            if (string.IsNullOrEmpty(authenticatedUserId))
            {
                return Unauthorized();
            }
            var quantity = await _inventoryService.GetCardPackQuantityAsync(authenticatedUserId, cardPackId);
            return Ok(quantity);
        }

        
        [HttpPost("random")]
        public async Task<ActionResult<AddRandomPackResponseDTO>> GetRandomCardPack()
        {
           var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var addedPack = await _inventoryService.AddRandomCardPackAsync(userId);

            return Ok(addedPack);
        }
    }
}