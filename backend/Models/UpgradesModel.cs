using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;



namespace backend.Models
{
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
        
        public int Impact { get; set; } = 1;

        [Required]
        [MaxLength(20)]
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public UpgradeType Update { get; set; } = UpgradeType.Gold;
          
    }

    public enum UpgradeType
    {
        Gold,
        Progress,
        Unlock
    }
}