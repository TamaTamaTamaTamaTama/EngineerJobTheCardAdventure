using backend.Data;
using backend.DTOs;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class StatService : IStatService
    {
        private const int MAX_CLICKS_PER_SECOND = 20;
        private readonly AppDbContext _context;
        private readonly IInventoryService _inventoryService;
        private readonly Random _random = new();

        public StatService(AppDbContext context, IInventoryService inventoryService)
        {
            _context = context;
            _inventoryService = inventoryService;
        }

        public static (bool IsValid, string? Reason) ValidateEarnedAmount(
            int amount,
            long earnedSinceMs,
            DateTime? lastServerEarn,
            long goldPerClick = 1)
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

            var effectiveGoldPerClick = goldPerClick <= 0 ? 1 : goldPerClick;
            var clicksEquivalent = Math.Ceiling((double)amount / effectiveGoldPerClick);

            var maxAllowedClicks = maxClicks * 1.5;

            if (clicksEquivalent > maxAllowedClicks)
            {
                return (false, $"Amount {amount} (≈{clicksEquivalent} clicks) exceeds maximum {maxAllowedClicks} clicks for {secondsElapsed}s");
            }

            return (true, null);
        }

        public async Task<StatSyncResponse> SetRandomProgressAsync(string userId, int newValue)
        {
            try
            {
                await _context.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(u => u.SetProperty(
                        user => user.CurrentProgressOnRandomPack,
                        user => newValue
                    ));

                return new StatSyncResponse
                {
                    Success = true,
                    NewTotal = null
                };
            }
            catch (Exception)
            {
                return new StatSyncResponse
                {
                    Success = false
                };
            }
        }

        public async Task<StatProgressResponse> GetRandomProgressAsync(string userId)
        {
            var progress = await _context.Users
                .Where(u => u.Id == userId)
                .Select(u => (int?)u.CurrentProgressOnRandomPack)
                .FirstOrDefaultAsync();

            if (!progress.HasValue)
            {
                return new StatProgressResponse
                {
                    Success = false,
                    CurrentProgress = 0
                };
            }

            return new StatProgressResponse
            {
                Success = true,
                CurrentProgress = progress.Value
            };
        }

        public async Task<StatTotalsDto?> GetStatTotalsAsync(string userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
                return null;

            return new StatTotalsDto
            {
                TotalCoins = user.TotalCoins,
                PremiumCurrency = user.PremiumCurrency,
                GoldPerClick = user.GoldPerClick,
                ProgressPerClick = user.ProgressPerClick,
                CurrentProgress = user.CurrentProgressOnRandomPack,
                ServerTime = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
            };
        }

        public async Task<StatTotalsDto?> GrantAdminCurrencyAsync(string userId, long goldAmount, long premiumAmount)
        {
            try
            {
                await _context.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(u => u
                        .SetProperty(x => x.TotalCoins, x => x.TotalCoins + goldAmount)
                        .SetProperty(x => x.PremiumCurrency, x => x.PremiumCurrency + premiumAmount)
                    );

                return await GetStatTotalsAsync(userId);
            }
            catch (Exception)
            {
                return null;
            }
        }

        public async Task<OverlayCommitResponseDto?> CommitOverlayAsync(string userId, OverlayCommitDto dto)
        {
            if (dto == null)
                return null;

            AddRandomPackResponseDTO? awardedPack = null;

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
                if (user == null)
                    return null;

                if (dto.PendingCoins > 0)
                {
                    user.TotalCoins += dto.PendingCoins;
                }

                if (dto.PendingPremium > 0)
                {
                    user.PremiumCurrency += dto.PendingPremium;
                }

                var shouldAwardPack = false;
                if (dto.PendingProgress > 0)
                {
                    var combined = user.CurrentProgressOnRandomPack + dto.PendingProgress;
                    if (combined >= 100)
                    {
                        user.CurrentProgressOnRandomPack = 0;
                        shouldAwardPack = true;
                    }
                    else
                    {
                        user.CurrentProgressOnRandomPack = combined;
                    }
                }

                await _context.SaveChangesAsync();

                if (shouldAwardPack)
                {
                    awardedPack = await _inventoryService.AddRandomCardPackAsync(userId);
                    if (awardedPack == null || !awardedPack.isSuccess)
                    {
                        await transaction.RollbackAsync();
                        return null;
                    }
                }

                await transaction.CommitAsync();

                return new OverlayCommitResponseDto
                {
                    TotalCoins = user.TotalCoins,
                    PremiumCurrency = user.PremiumCurrency,
                    CurrentProgress = user.CurrentProgressOnRandomPack,
                    ServerTime = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
                    AwardedPack = awardedPack
                };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return null;
            }
        }
    }
}
