namespace backend.DTOs
{
    public class CardCreateDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? FlavorText { get; set; }
        public int? TribeId { get; set; }
        public int? RarityId { get; set; }
        public int? Attack { get; set; }
        public int? Health { get; set; }
        public int? ManaCost { get; set; }
        public string? ImagePath { get; set; }
        public int? CardPackId { get; set; }
    }

    public class CardUpdateDto
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? FlavorText { get; set; }
        public int? TribeId { get; set; }
        public int? RarityId { get; set; }
        public int? Attack { get; set; }
        public int? Health { get; set; }
        public int? ManaCost { get; set; }
        public string? ImagePath { get; set; }
        public int? CardPackId { get; set; }
    }
}
