using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using backend.Models;
using backend.Services.Interfaces;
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
           return Ok(inventory);
       }

        [HttpGet("me")]
        public async Task<ActionResult<List<UserInventoryDTO>>> GetMyInventory()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var authenticatedUserId = userIdClaim.Value;
            var inventory = await _inventoryService.GetUserInventoryAsync(authenticatedUserId);
            return Ok(inventory);
        }

        [HttpPost("{userId}/add/{cardPackId}")]
        public async Task<ActionResult<UserInventory>> AddCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var authenticatedUserId = userIdClaim.Value;
            var result = await _inventoryService.AddCardPackToUserAsync(authenticatedUserId, cardPackId, quantity);
            if (result == null) return BadRequest("Failed to add card pack");
            return Ok(result);
        }

        [HttpPost("{userId}/remove/{cardPackId}")]
        public async Task<ActionResult> RemoveCardPack(string userId, int cardPackId, [FromQuery] int quantity = 1)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var authenticatedUserId = userIdClaim.Value;
            var result = await _inventoryService.RemoveCardPackFromUserAsync(authenticatedUserId, cardPackId, quantity);
            if (!result) return BadRequest("Failed to remove card pack");
            return Ok("Card pack removed successfully");
        }

        public class PurchaseRequest
        {
            public int PackId { get; set; }
            public int Quantity { get; set; } = 1;
        }

        public class PurchaseResponse
        {
            public bool Success { get; set; }
            public string? Message { get; set; }
            public long? NewCoinBalance { get; set; }
            public UserInventory? Inventory { get; set; }
        }

       
        [HttpPost("purchase")]
        public async Task<ActionResult<PurchaseResponse>> Purchase([FromBody] PurchaseRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            if (userIdClaim == null)
            {
                return Unauthorized(new PurchaseResponse { Success = false, Message = "User not authenticated" });
            }

            var authenticatedUserId = userIdClaim.Value;

            var result = await _inventoryService.PurchaseCardPackAsync(authenticatedUserId, request.PackId, request.Quantity);
            if (result == null) return BadRequest(new PurchaseResponse { Success = false, Message = "Purchase failed" });

            return Ok(new PurchaseResponse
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
      
            var purchaseReq = new PurchaseRequest { PackId = cardPackId, Quantity = quantity };
            var resp = await Purchase(purchaseReq);
            if (resp.Result is ObjectResult obj && obj.Value is PurchaseResponse pr && pr.Success && pr.Inventory != null)
            {
                return Ok(pr.Inventory);
            }

         
            if (resp.Result is ObjectResult failureObj && failureObj.Value is PurchaseResponse failure)
            {
                return BadRequest(failure.Message ?? "Purchase failed");
            }

            return BadRequest("Purchase failed");
        }

        [HttpGet("{userId}/quantity/{cardPackId}")]
        public async Task<ActionResult<int>> GetCardPackQuantity(string userId, int cardPackId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var authenticatedUserId = userIdClaim.Value;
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