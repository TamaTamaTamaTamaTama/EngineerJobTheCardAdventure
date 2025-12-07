namespace backend.DTOs
{
    public class LoginResultDto
    {
        public string Email { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public DateTime Expiration { get; set; }
        [System.Text.Json.Serialization.JsonIgnore]
        public string Token { get; set; } = string.Empty;
        public string[] Roles { get; set; } = Array.Empty<string>();
    }
}
