using backend.Interfaces;
using backend.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using backend.Helpers;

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
            var authenticatedUserId = User.GetUserId();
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

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateUpgrade([FromBody] AdminUpgradeRequest req)
        {
            var created = await _upgradeService.CreateUpgradeAsync(req);
            return CreatedAtAction(nameof(GetUpgrade), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateUpgrade(int id, [FromBody] AdminUpgradeRequest req)
        {
            var updated = await _upgradeService.UpdateUpgradeAsync(id, req);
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


        [HttpPost("purchase")]
        public async Task<ActionResult<PurchaseResponse>> Purchase([FromBody] PurchaseRequest request)
        {
            var authenticatedUserId = User.GetUserId();
            if (string.IsNullOrEmpty(authenticatedUserId))
            {
                return Unauthorized(new PurchaseResponse { Success = false, Message = "User not authenticated" });
            }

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