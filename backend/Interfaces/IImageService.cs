namespace backend.Interfaces
{
    public interface IImageService
    {
        Task<ImageProcessResult> ProcessAndSaveCardImageAsync(int cardId, IFormFile file, string contentRootPath, string? storedKey = null);
        Task<ImageProcessResult> ProcessAndSavePackCoverAsync(int packId, IFormFile file, string contentRootPath, string? storedKey = null, int? sx = null, int? sy = null, int? sw = null, int? sh = null);
    }

    public class ImageProcessResult
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public string? StoredKey { get; set; }
        public string? NormalizedPath { get; set; }
    }
}
