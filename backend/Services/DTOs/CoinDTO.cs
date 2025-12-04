namespace backend.DTOs
{
    public class GetCoinsResponse
    {
        public long TotalCoins { get; set; }
        public long PremiumCurrency { get; set; }
    }

    public class SyncCoinsRequest
    {
        public int Amount { get; set; }
        public long EarnedSince { get; set; } 
    }

    public class SyncCoinsResponse
    {
        public bool Success { get; set; }
        public long NewTotal { get; set; }
        public long ServerTime { get; set; } 
    }

    public class SyncRandomProgressResponse
    {
        public bool Success { get; set; } = false;
        public int? NewProgress { get; set; }
    }

    public class GetRandomProgressResponse
    {
        public bool Success { get; set; } = false;
        public int? CurrentProgress { get; set; }
    }
}