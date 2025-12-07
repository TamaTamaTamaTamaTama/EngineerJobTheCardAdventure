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

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUpgrade(int id)
        {
            var upgrade = await _upgradeService.GetUpgradeByIdAsync(id);
            if (upgrade == null) return NotFound();
            return Ok(upgrade);
        }

        public class AdminUpgradeRequest
        {
            public string Name { get; set; } = string.Empty;
            public long Cost { get; set; }
            public int Impact { get; set; }
            public string Update { get; set; } = "Gold";
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateUpgrade([FromBody] AdminUpgradeRequest req)
        {
            var upgrade = new backend.Models.Upgrades
            {
                Name = req.Name,
                Cost = req.Cost,
                Impact = req.Impact,
                Update = Enum.TryParse<backend.Models.UpgradeType>(req.Update, out var t) ? t : backend.Models.UpgradeType.Gold,
                Description = string.Empty
            };

            var created = await _upgradeService.CreateUpgradeAsync(upgrade);
            return CreatedAtAction(nameof(GetUpgrade), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateUpgrade(int id, [FromBody] AdminUpgradeRequest req)
        {
            var upgrade = new backend.Models.Upgrades
            {
                Name = req.Name,
                Cost = req.Cost,
                Impact = req.Impact,
                Update = Enum.TryParse<backend.Models.UpgradeType>(req.Update, out var t) ? t : backend.Models.UpgradeType.Gold,
                Description = string.Empty
            };

            var updated = await _upgradeService.UpdateUpgradeAsync(id, upgrade);
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteUpgrade(int id)
        {
            var ok = await _upgradeService.DeleteUpgradeAsync(id);
            if (!ok) return NotFound();
            return NoContent();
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