namespace backend.Helpers
{
    public static class ImagePathHelper
    {
        public static string Normalize(string? p, string imageFolder, string placeholderFile)
        {
            if (string.IsNullOrWhiteSpace(p)) return placeholderFile;

            var s = p.Replace('\\', '/').Trim();

            while (s.StartsWith("../") || s.StartsWith("..\\")) s = s.Substring(3);
            s = s.TrimStart('/');
            if (s.Contains("..")) return placeholderFile;

            var lower = s.ToLowerInvariant();

            if (!s.Contains('/'))
            {
                if (lower.EndsWith(".jpg") || lower.EndsWith(".jpeg") || lower.EndsWith(".png") || lower.EndsWith(".webp") || lower.EndsWith(".gif") || lower.EndsWith(".svg"))
                {
                    return $"/Images/{imageFolder}/{s}";
                }

                return $"/Images/{imageFolder}/{s}.jpg";
            }

            if (s.StartsWith("Images/", StringComparison.OrdinalIgnoreCase)) return "/" + s;
            if (s.StartsWith(imageFolder + "/", StringComparison.OrdinalIgnoreCase)) return "/Images/" + s;

            return placeholderFile;
        }
    }
}
