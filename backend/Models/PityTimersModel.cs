using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    public class PityTimer
    {
        [Key]
        public int Id { get; set; }

        [ForeignKey("User")]
        public string UserId { get; set; } = string.Empty;
        public virtual User User { get; set; } = null!;

        [ForeignKey("Rarity")]
        public int RarityId { get; set; }
        public virtual Rarity Rarity { get; set; } = null!;

        [ForeignKey("CardPack")]
        public int CardPackId { get; set; }
        public virtual CardPack CardPack { get; set; } = null!;

        [Required]
        public int Counter { get; set; } = 0;

        [Required]
        public int MaxCount { get; set; }
    }

}