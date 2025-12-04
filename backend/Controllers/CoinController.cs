using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.DTOs;
using backend.Services;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CoinsController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly ILogger<CoinsController> _logger;
        private readonly CoinService _coinService; 

        public CoinsController(
            UserManager<User> userManager,
            ILogger<CoinsController> logger,
            CoinService coinService)
        {
            _userManager = userManager;
            _logger = logger;
            _coinService = coinService;
        }

        [HttpGet]
        [Authorize]
        public async Task<ActionResult<GetCoinsResponse>> GetCoins()
        {
            var user = await _userManager.GetUserAsync(User);
            
            if (user == null)
            {
                _logger.LogWarning("GetCoins: User not found");
                return Unauthorized(new { error = "User not found" });
            }

            return Ok(new GetCoinsResponse
            {
                TotalCoins = user.TotalCoins,
                PremiumCurrency = user.PremiumCurrency
            });
        }

        [HttpPost("add")]
        [Authorize]
        public async Task<ActionResult<SyncCoinsResponse>> AddCoins([FromBody] SyncCoinsRequest request)
        {
            var user = await _userManager.GetUserAsync(User);
            
            if (user == null)
            {
                _logger.LogWarning("AddCoins: User not found");
                return Unauthorized(new { error = "User not found" });
            }

            if (request.Amount <= 0)
            {
                _logger.LogWarning($"AddCoins: Invalid amount {request.Amount} for user {user.Id}");
                return BadRequest(new { error = "Invalid amount" });
            }

            if (request.Amount > 10000) 
            {
                _logger.LogWarning($"AddCoins: Amount {request.Amount} too large for user {user.Id}");
                return BadRequest(new { error = "Amount too large" });
            }

          
            var validation = CoinService.ValidateEarnedAmount(
                request.Amount,
                request.EarnedSince,
                user.LastCoinEarn
            );

            if (!validation.IsValid)
            {
                _logger.LogWarning($"AddCoins: Validation failed for user {user.Id}: {validation.Reason}");
                return BadRequest(new { error = "Invalid coin amount", reason = validation.Reason });
            }

            user.TotalCoins += request.Amount;
            user.LastCoinEarn = DateTime.UtcNow;
            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            
            if (!result.Succeeded)
            {
                _logger.LogError($"AddCoins: Failed to update user {user.Id}");
                return StatusCode(500, new { error = "Failed to update coins" });
            }

            _logger.LogInformation($"User {user.Id} earned {request.Amount} coins. New total: {user.TotalCoins}");

            return Ok(new SyncCoinsResponse
            {
                Success = true,
                NewTotal = user.TotalCoins,
                ServerTime = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
            });
        }

        [HttpPost("SetProgress/{newValue}")]
        [Authorize]
        public async Task<ActionResult<SyncRandomProgressResponse>> SetProgress(int newValue)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId)) 
            {
                return Unauthorized();
            }


            var result = await _coinService.SetRandomProgressAsync(userId, newValue);
            return Ok(result);
        }

        [HttpGet("GetProgress")]
        [Authorize]
        public async Task<ActionResult<GetRandomProgressResponse>> GetProgress()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId)) 
            {
                return Unauthorized();
            }

            var result = await _coinService.GetRandomProgressAsync(userId);
            return Ok(result);
        }
    }
}