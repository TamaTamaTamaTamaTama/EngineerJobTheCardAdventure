namespace backend.DTOs
{
    public class StatTotalsDto
    {
        public long TotalCoins { get; set; }
        public long PremiumCurrency { get; set; }
        public long GoldPerClick { get; set; }
        public int ProgressPerClick { get; set; }
        public int CurrentProgress { get; set; }
        public long? ServerTime { get; set; }
    }

    public class StatProgressDto
    {
        public int CurrentProgress { get; set; }
    }

    public class StatSyncResponse
    {
        public bool Success { get; set; }
        public long? NewTotal { get; set; }
        public long? ServerTime { get; set; }
    }

    public class StatProgressResponse
    {
        public bool Success { get; set; } = false;
        public int? CurrentProgress { get; set; }
    }
}
