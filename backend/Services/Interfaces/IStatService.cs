using backend.DTOs;

namespace backend.Services.Interfaces
{
    public interface IStatService
    {
        Task<StatSyncResponse> SetRandomProgressAsync(string userId, int newValue);
        Task<StatProgressResponse> GetRandomProgressAsync(string userId);
        Task<OverlayCommitResponseDto?> CommitOverlayAsync(string userId, OverlayCommitDto dto);
        Task<StatTotalsDto?> GetStatTotalsAsync(string userId);
        Task<StatTotalsDto?> GrantAdminCurrencyAsync(string userId, long goldAmount, long premiumAmount);
    }
}
