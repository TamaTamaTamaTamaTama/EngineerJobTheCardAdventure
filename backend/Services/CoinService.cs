using backend.Data;
using backend.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class CoinService
    {
        private const int MAX_CLICKS_PER_SECOND = 20;
        private readonly AppDbContext _context;
        private readonly Random _random = new();

        public CoinService(AppDbContext context)
        {
            _context = context;
        }

        public static (bool IsValid, string? Reason) ValidateEarnedAmount(
            int amount,
            long earnedSinceMs,
            DateTime? lastServerEarn)
        {
            var earnedSinceDateTime = DateTimeOffset.FromUnixTimeMilliseconds(earnedSinceMs).UtcDateTime;
            
            var startTime = lastServerEarn.HasValue 
                ? (earnedSinceDateTime > lastServerEarn.Value ? earnedSinceDateTime : lastServerEarn.Value)
                : earnedSinceDateTime;
            
            var timeElapsed = DateTime.UtcNow - startTime;
            var secondsElapsed = timeElapsed.TotalSeconds;

            if (secondsElapsed < 0)
            {
                return (false, "Invalid timestamp");
            }

            var maxClicks = Math.Ceiling(secondsElapsed * MAX_CLICKS_PER_SECOND);
            
            var maxAllowed = maxClicks * 1.5;

            if (amount > maxAllowed)
            {
                return (false, $"Amount {amount} exceeds maximum {maxAllowed} for {secondsElapsed}s");
            }

            return (true, null);
        }

        public async Task<ActionResult<SyncRandomProgressResponse>> SetRandomProgressAsync(string userId, int newValue)
        {
            try
            {
                await _context.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(u => u.SetProperty(
                        user => user.CurrentProgressOnRandomPack,
                        user => newValue
                    ));

                return new SyncRandomProgressResponse
                {
                    Success = true,
                    NewProgress = newValue
                };
            }
            catch (Exception)
            {
                return new SyncRandomProgressResponse
                {
                    Success = false
                };
            }
        }

        public async Task<GetRandomProgressResponse> GetRandomProgressAsync(string userId)
        {
            var progress = await _context.Users
                .Where(u => u.Id == userId)
                .Select(u => (int?)u.CurrentProgressOnRandomPack)
                .FirstOrDefaultAsync();

            if (!progress.HasValue)
            {
                return new GetRandomProgressResponse
                {
                    Success = false,
                    CurrentProgress = 0
                };
            }

            return new GetRandomProgressResponse
            {
                Success = true,
                CurrentProgress = progress.Value
            };
        }
    }
}