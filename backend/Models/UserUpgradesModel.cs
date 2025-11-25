using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    public class UserUpgrades
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(450)]
        public string UserId { get; set; } = null!;

        [ForeignKey(nameof(UserId))]
        public User? User { get; set; }

        [Required]
        public int UpgradeId { get; set; }

        [ForeignKey(nameof(UpgradeId))]
        public Upgrades? Upgrade { get; set; }

        public bool IsOwned { get; set; } = false;
    }
}
