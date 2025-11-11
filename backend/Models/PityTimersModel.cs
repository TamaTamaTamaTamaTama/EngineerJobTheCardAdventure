using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    public class PityTimer
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]    
        public int Id { get; set; }

        [ForeignKey("User")]
        public string UserId { get; set; } = string.Empty;
        public virtual User User { get; set; } = null!;

        [ForeignKey("CardPack")]
        public int CardPackId { get; set; }
        public virtual CardPack CardPack { get; set; } = null!;

        [Required]
        public int CommonCounter { get; set; } = 0;

        [Required]
        public int RareCounter { get; set; } = 0;

        [Required]
        public int EpicCounter { get; set; } = 0;

        [Required]
        public int LegendaryCounter { get; set; } = 0;

        [Required]
        public int ExaltedCounter { get; set; } = 0;

    }

}