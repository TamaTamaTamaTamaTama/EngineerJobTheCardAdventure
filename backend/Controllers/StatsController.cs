using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Helpers;
using backend.Interfaces;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StatsController : ControllerBase
    {
        private readonly IStatService _statService;

        public StatsController(IStatService statService)
        {
            _statService = statService;
        }

        [HttpGet]
        [Authorize]
        public async Task<ActionResult<StatTotalsDto>> GetStats()
        {
            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();
            var totals = await _statService.GetStatTotalsAsync(userId);
            if (totals == null)
            {
                return NotFound(new { error = "User not found" });
            }

            return Ok(totals);
        }

        [HttpPost("commit")]
        [Authorize]
        public async Task<IActionResult> CommitOverlay([FromBody] OverlayCommitDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { error = "User not found" });
            }

            var result = await _statService.CommitOverlayAsync(userId, dto);
            if (result == null)
            {
                return StatusCode(500, new { error = "Commit failed" });
            }

            if (result.AwardedPack?.AwardedPack?.ImagePath != null)
            {
                result.AwardedPack.AwardedPack.ImagePath = ImagePathHelper.Normalize(
                    result.AwardedPack.AwardedPack.ImagePath,
                    "CardPackCovers",
                    "/Images/CardPackCovers/placeholder.jpg");
            }

            return Ok(result);
        }

        [HttpPost("admin/grant-self")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GrantAdminSelf()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { error = "User not found" });
            }

            const long goldAmount = 100_000;
            const long premiumAmount = 100_000;

            var totals = await _statService.GrantAdminCurrencyAsync(userId, goldAmount, premiumAmount);
            if (totals == null)
            {
                return StatusCode(500, new { error = "Grant failed" });
            }

            return Ok(totals);
        }
    }
}
