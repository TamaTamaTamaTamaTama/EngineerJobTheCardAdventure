using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    public class Card
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(256)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(600)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(600)]
        public string FlavorText { get; set; } = string.Empty;

        [Required]
        public int Attack { get; set; }

        [Required]
        public int Health { get; set; }

        [Required]
        [Range(0, 25)]
        public int ManaCost { get; set; }

        [ForeignKey("Rarity")]
        public int RarityId { get; set; }
        public virtual Rarity Rarity { get; set; } = null!;

        [ForeignKey("Tribe")]
        public int? TribeId { get; set; }
        public virtual Tribe Tribe { get; set; } = null!;

        [ForeignKey("CardPack")]
        public int CardPackId { get; set; }
        public virtual CardPack CardPack { get; set; } = null!;

       public string ImagePath { get; set; } = "/Images/CardsSplashArt/placeholderCard.jpg";
    }
    
}