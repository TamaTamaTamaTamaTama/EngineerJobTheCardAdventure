using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;


namespace backend.Models
{
    public class PackRarityProbabilities
    {
        [Key]
        public int Id { get; set; }

        [ForeignKey("CardPack")]
        public int CardPackId { get; set; }
        public virtual CardPack CardPack { get; set; } = null!;


        [ForeignKey("Rarity")]
        public int RarityId { get; set; }
        public virtual Rarity Rarity { get; set; } = null!;

        [Required]
        [Range(0.0, 100.0)]
        public double ProbabilityPercentage { get; set; }
    }

}