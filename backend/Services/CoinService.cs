namespace backend.Services
{
    public class CoinService
    {
        private const int MAX_CLICKS_PER_SECOND = 20;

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
    }
}