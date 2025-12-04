namespace backend.DTOs
{
    public class UserDto
    {
        public string Id { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public long GoldPerClick { get; set; }
        public int ProgressPerClick { get; set; }
        public int CurrentProgressOnRandomPack { get; set; }
    }
}