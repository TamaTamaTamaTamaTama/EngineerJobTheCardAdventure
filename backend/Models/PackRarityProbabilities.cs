using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;


namespace backend.Models
{
    public class PackRarityProbabilities
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]  
        public int Id { get; set; }

        [ForeignKey("CardPack")]
        public int CardPackId { get; set; }
        public virtual CardPack CardPack { get; set; } = null!;


        [Required]
        [Range(0.0, 100.0)]
        public double CommonPercentage { get; set; }

        [Required]
        [Range(0.0, 100.0)]
        public double RarePercentage { get; set; }

        [Required]
        [Range(0.0, 100.0)]
        public double EpicPercentage { get; set; }

        [Required]
        [Range(0.0, 100.0)]
        public double LegendaryPercentage { get; set; }

        [Required]
        [Range(0.0, 100.0)]
        public double ExaltedPercentage { get; set; }
    }

}