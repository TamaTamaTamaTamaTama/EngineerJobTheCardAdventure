using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Identity;

namespace backend.Models
{
    public class User : IdentityUser
    {
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        [Column(TypeName = "bigint")]
        public long TotalCoins { get; set; } = 0;

        [Column(TypeName = "bigint")]
        public long PremiumCurrency { get; set; } = 0;
        public DateTime? LastCoinEarn { get; set; }
    
        [Column(TypeName = "bigint")]
        public long GoldPerClick { get; set; } = 1;

        [Range(1, 100)]
        public int ProgressPerClick { get; set; } = 1;

        [Range(0, 100)]
        public int CurrentProgressOnRandomPack { get; set; } = 0;
    }
}