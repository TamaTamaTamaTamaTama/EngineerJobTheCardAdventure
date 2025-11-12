using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    public class UserCollections
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [ForeignKey("User")]
        public string UserId { get; set; } = string.Empty;
        public virtual User User { get; set; } = null!;

        [Required]
        [ForeignKey("Card")]
        public int CardId { get; set; }
        public virtual Card Card { get; set; } = null!;

        [Required]
        [Range(0, 100)]
        public int Quantity { get; set; } = 0;

    }
}

