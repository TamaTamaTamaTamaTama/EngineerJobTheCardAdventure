using backend.Interfaces;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Jpeg;
using SixLabors.ImageSharp.Processing;


namespace backend.Services
{
    public class ImageService : IImageService
    {
        private readonly ILogger<ImageService> _logger;

        public ImageService(ILogger<ImageService> logger)
        {
            _logger = logger;
        }

        public async Task<ImageProcessResult> ProcessAndSaveCardImageAsync(int cardId, IFormFile file, string contentRootPath, string? storedKey = null)
        {
            if (file == null || file.Length == 0)
            {
                return new ImageProcessResult { Success = false, Message = "No file uploaded" };
            }

            try
            {
                var imagesRoot = Path.Combine(contentRootPath, "Images", "CardsSplashArt");
                if (!Directory.Exists(imagesRoot)) Directory.CreateDirectory(imagesRoot);

                var key = storedKey;
                if (string.IsNullOrWhiteSpace(key)) key = $"card-{cardId}";

                var onDiskFileName = key.EndsWith('.' + "jpg", StringComparison.OrdinalIgnoreCase) ? key : key + ".jpg";
                var filePath = Path.Combine(imagesRoot, onDiskFileName);

                if (System.IO.File.Exists(filePath))
                {
                    _logger?.LogWarning("Upload rejected: file already exists for card {CardId} -> {File}", cardId, filePath);
                    return new ImageProcessResult { Success = false, Message = "Image file already exists and will not be overwritten" };
                }

                using (var img = await Image.LoadAsync(file.OpenReadStream()))
                {
                    const int ReqW = 1024;
                    const int ReqH = 572;
                    if (img.Width < ReqW || img.Height < ReqH)
                    {
                        return new ImageProcessResult { Success = false, Message = "Image is too small. Minimum size is 1024x572." };
                    }

                    if (img.Width != ReqW || img.Height != ReqH)
                    {
                        var left = Math.Max(0, (img.Width - ReqW) / 2);
                        var top = Math.Max(0, (img.Height - ReqH) / 2);
                        img.Mutate(x => x.Crop(new Rectangle(left, top, ReqW, ReqH)));
                    }

                    var encoder = new JpegEncoder { Quality = 85 };
                    await img.SaveAsJpegAsync(filePath, encoder);
                }

                var normalized = Helpers.ImagePathHelper.Normalize(key, "CardsSplashArt", "/Images/CardsSplashArt/placeholder.jpg");

                return new ImageProcessResult { Success = true, StoredKey = key, NormalizedPath = normalized };
            }
            catch (Exception ex)
            {
                _logger?.LogError(ex, "Failed to process and save image for card {CardId}", cardId);
                return new ImageProcessResult { Success = false, Message = "Failed to save file: " + ex.Message };
            }
        }

        public async Task<ImageProcessResult> ProcessAndSavePackCoverAsync(int packId, IFormFile file, string contentRootPath, string? storedKey = null, int? sx = null, int? sy = null, int? sw = null, int? sh = null)
        {
            if (file == null || file.Length == 0)
            {
                return new ImageProcessResult { Success = false, Message = "No file uploaded" };
            }

            try
            {
                var imagesRoot = Path.Combine(contentRootPath, "Images", "CardPackCovers");
                if (!Directory.Exists(imagesRoot)) Directory.CreateDirectory(imagesRoot);

                var key = storedKey;
                if (string.IsNullOrWhiteSpace(key)) key = $"pack-{packId}";

                var onDiskFileName = key.EndsWith('.' + "jpg", StringComparison.OrdinalIgnoreCase) ? key : key + ".jpg";
                var filePath = Path.Combine(imagesRoot, onDiskFileName);



                using (var img = await Image.LoadAsync(file.OpenReadStream()))
                {
                    const int ReqSize = 1024;
                    if (img.Width < ReqSize || img.Height < ReqSize)
                    {
                        return new ImageProcessResult { Success = false, Message = "Image is too small. Minimum size is 1024x1024." };
                    }

                    if (sx.HasValue && sy.HasValue && sw.HasValue && sh.HasValue)
                    {
                        var csx = Math.Max(0, Math.Min(img.Width - 1, sx.Value));
                        var csy = Math.Max(0, Math.Min(img.Height - 1, sy.Value));
                        var csw = Math.Max(1, Math.Min(img.Width - csx, sw.Value));
                        var csh = Math.Max(1, Math.Min(img.Height - csy, sh.Value));
                        img.Mutate(x => x.Crop(new Rectangle(csx, csy, csw, csh)).Resize(ReqSize, ReqSize));
                    }
                    else
                    {
                        if (img.Width != ReqSize || img.Height != ReqSize)
                        {
                            var left = Math.Max(0, (img.Width - ReqSize) / 2);
                            var top = Math.Max(0, (img.Height - ReqSize) / 2);
                            img.Mutate(x => x.Crop(new Rectangle(left, top, ReqSize, ReqSize)));
                        }
                    }

                    var encoder = new JpegEncoder { Quality = 85 };
                    await img.SaveAsJpegAsync(filePath, encoder);
                }

                var normalized = Helpers.ImagePathHelper.Normalize(key, "CardPackCovers", "/Images/CardPackCovers/placeholder.jpg");

                return new ImageProcessResult { Success = true, StoredKey = key, NormalizedPath = normalized };
            }
            catch (Exception ex)
            {
                _logger?.LogError(ex, "Failed to process and save image for pack {PackId}", packId);
                return new ImageProcessResult { Success = false, Message = "Failed to save file: " + ex.Message };
            }
        }
    }
}
