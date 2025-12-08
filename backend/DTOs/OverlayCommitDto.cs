namespace backend.DTOs
{
    public class OverlayCommitDto
    {
        public long PendingCoins { get; set; }
        public int PendingProgress { get; set; }
        public long PendingPremium { get; set; }
    }

    public class OverlayCommitResponseDto
    {
        public long TotalCoins { get; set; }
        public long PremiumCurrency { get; set; }
        public int CurrentProgress { get; set; }
        public long? ServerTime { get; set; }
        public AddRandomPackResponseDTO? AwardedPack { get; set; }
    }
}
