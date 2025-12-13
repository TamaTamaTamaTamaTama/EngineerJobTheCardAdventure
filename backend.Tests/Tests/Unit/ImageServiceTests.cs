using backend.Services;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Formats.Jpeg;
using Xunit;

namespace Backend.Tests.Unit
{
    public class ImageServiceTests : IDisposable
    {
        private readonly string _tempRoot;

        public ImageServiceTests()
        {
            _tempRoot = Path.Combine(Path.GetTempPath(), "ImageServiceTests", Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(_tempRoot);
        }

        public void Dispose()
        {
            try
            {
                if (Directory.Exists(_tempRoot)) Directory.Delete(_tempRoot, true);
            }
            catch { }
        }

        private IFormFile CreateJpegFormFile(int width, int height)
        {
            var ms = new MemoryStream();
            using (var img = new Image<Rgba32>(width, height))
            {
                img.SaveAsJpeg(ms, new JpegEncoder { Quality = 75 });
            }
            ms.Position = 0;
            return new FormFile(ms, 0, ms.Length, "file", "test.jpg") { Headers = new HeaderDictionary(), ContentType = "image/jpeg" };
        }

        [Fact]
        public async Task ProcessAndSaveCardImageAsync_ReturnsError_WhenImageTooSmall()
        {
            var svc = new ImageService(Microsoft.Extensions.Logging.Abstractions.NullLogger<ImageService>.Instance);
            var file = CreateJpegFormFile(500, 400);

            var res = await svc.ProcessAndSaveCardImageAsync(1, file, _tempRoot, "small-test");

            res.Success.Should().BeFalse();
            res.Message.Should().NotBeNull();
            res.Message!.ToLowerInvariant().Should().Contain("too small");
        }

        [Fact]
        public async Task ProcessAndSaveCardImageAsync_CropsAndSaves_WhenImageLargeEnough()
        {
            var svc = new ImageService(Microsoft.Extensions.Logging.Abstractions.NullLogger<ImageService>.Instance);
            var file = CreateJpegFormFile(2048, 800); 
            var key = "card-42";

            var res = await svc.ProcessAndSaveCardImageAsync(42, file, _tempRoot, key);

            res.Success.Should().BeTrue();
            res.StoredKey.Should().Be(key);
            var expectedOnDisk = Path.Combine(_tempRoot, "Images", "CardsSplashArt", key + ".jpg");
            File.Exists(expectedOnDisk).Should().BeTrue();
        }

        [Fact]
        public async Task ProcessAndSaveCardImageAsync_ReturnsConflict_WhenFileAlreadyExists()
        {
            var svc = new ImageService(Microsoft.Extensions.Logging.Abstractions.NullLogger<ImageService>.Instance);
            var file = CreateJpegFormFile(1200, 800);
            var key = "dup-card";

            var imagesRoot = Path.Combine(_tempRoot, "Images", "CardsSplashArt");
            Directory.CreateDirectory(imagesRoot);
            var existingPath = Path.Combine(imagesRoot, key + ".jpg");
           
            await File.WriteAllTextAsync(existingPath, "exists");

            var res = await svc.ProcessAndSaveCardImageAsync(7, file, _tempRoot, key);

            res.Success.Should().BeFalse();
            res.Message.Should().NotBeNull();
            res.Message!.ToLowerInvariant().Should().Contain("already exists");
        }
    }
}
