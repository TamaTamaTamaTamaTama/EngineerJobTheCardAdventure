using backend.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace backend.Controllers
{


    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UpgradesController : ControllerBase
    {
        private readonly IUpgradeService _upgradeService;

        public UpgradesController(IUpgradeService upgradeService)
        {
            _upgradeService = upgradeService;
        }

        [HttpGet("all")]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllUpgrades()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id");
            string? authenticatedUserId = userIdClaim?.Value;

            var upgrades = await _upgradeService.GetAllUpgradesAsync(authenticatedUserId);
            return Ok(upgrades);
        }

        public class PurchaseRequest
        {
            public int UpgradeId { get; set; }
        }

        public class PurchaseResponse
        {
            public bool Success { get; set; }
            public string? Message { get; set; }
            public long? NewCoinBalance { get; set; }
            public long? NewGoldPerClick { get; set; }
            public int? NewProgressPerClick { get; set; }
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

            var result = await _upgradeService.PurchaseUpgradeAsync(authenticatedUserId, request.UpgradeId);
            if (result == null) return BadRequest(new PurchaseResponse { Success = false, Message = "Purchase failed or insufficient funds" });

            return Ok(new PurchaseResponse
            {
                Success = true,
                Message = result.Message,
                NewCoinBalance = result.NewCoinBalance,
                NewGoldPerClick = result.NewGoldPerClick,
                NewProgressPerClick = result.NewProgressPerClick
            });
        }
    }
}