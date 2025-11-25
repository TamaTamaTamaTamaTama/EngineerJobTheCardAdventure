using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    public enum UpgradeType
    {
        Click,
        Multiplier
    }

    public class Upgrades
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(256)]
        public string Name { get; set; } = null!;

        [Column(TypeName = "bigint")]
        public long Cost { get; set; }

        [Required]
        public string Description { get; set; } = null!;

        [Required]
        public UpgradeType Type { get; set; } = UpgradeType.Click;

        public int? PreviousUpgradeId { get; set; }

        [ForeignKey(nameof(PreviousUpgradeId))]
        public Upgrades? PreviousUpgrade { get; set; }
        public ICollection<Upgrades>? NextUpgrades { get; set; } = new List<Upgrades>();

    }
}