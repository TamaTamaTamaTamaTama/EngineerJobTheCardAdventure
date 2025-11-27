using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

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
        
        [Required]
        public int Impact { get; set;} = 1;
    }
}