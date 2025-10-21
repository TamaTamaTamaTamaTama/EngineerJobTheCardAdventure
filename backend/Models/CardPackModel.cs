using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;


namespace backend.Models
{
    public class CardPack
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public int Price { get; set; }

        [Required]
        [Range(1, 10)]
        public int CardsInside { get; set; }

        public bool IsAvailable { get; set; } = true;

        public string? ImagePath { get; set; } = "../Images/CardPackCovers/placeholder.jpg";

    }

}