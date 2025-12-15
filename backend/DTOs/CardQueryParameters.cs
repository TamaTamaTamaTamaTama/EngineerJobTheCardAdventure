namespace backend.DTOs
{
    public class CardQueryParameters
    {
        public int? TribeId { get; set; }
        public int? CardPackId { get; set; }
        public int? RarityId { get; set; }
        public int? KeywordId { get; set; }

        public int? MinAttack { get; set; }
        public int? MaxAttack { get; set; }

        public int? MinHealth { get; set; }
        public int? MaxHealth { get; set; }

        public int? MinMana { get; set; }
        public int? MaxMana { get; set; }

        public string? Name { get; set; }

        public string? Sort { get; set; }

        public string? Order { get; set; }

        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 9;
    }
}
