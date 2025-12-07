using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services.Interfaces;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StatsController : ControllerBase
    {
        private readonly ILogger<StatsController> _logger;
        private readonly IStatService _statService;

        public StatsController(ILogger<StatsController> logger, IStatService statService)
        {
            _logger = logger;
            _statService = statService;
        }

        [HttpGet]
        [Authorize]
        public async Task<ActionResult<StatTotalsDto>> GetStats()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                _logger.LogWarning("GetStats: UserId claim missing");
                return Unauthorized(new { error = "User not found" });
            }

            var totals = await _statService.GetStatTotalsAsync(userId);
            if (totals == null)
            {
                _logger.LogWarning("GetStats: No user totals for {UserId}", userId);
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
                _logger.LogWarning("CommitOverlay: UserId claim missing");
                return Unauthorized(new { error = "User not found" });
            }

            if (dto == null)
            {
                return BadRequest(new { error = "Invalid payload" });
            }

            var result = await _statService.CommitOverlayAsync(userId, dto);
            if (result == null)
            {
                _logger.LogError("CommitOverlay: service failed for user {UserId}", userId);
                return StatusCode(500, new { error = "Commit failed" });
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
                _logger.LogWarning("GrantAdminSelf: UserId claim missing");
                return Unauthorized(new { error = "User not found" });
            }

            const long goldAmount = 100_000;
            const long premiumAmount = 100_000;

            var totals = await _statService.GrantAdminCurrencyAsync(userId, goldAmount, premiumAmount);
            if (totals == null)
            {
                _logger.LogError("GrantAdminSelf: grant failed for user {UserId}", userId);
                return StatusCode(500, new { error = "Grant failed" });
            }

            return Ok(totals);
        }
    }
}
