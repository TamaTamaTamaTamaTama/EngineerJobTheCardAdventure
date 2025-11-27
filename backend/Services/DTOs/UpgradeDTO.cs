using backend.Models;

namespace backend.DTOs
{
    public class AllUpgradesDTO
    {
        public List<Upgrades> Upgrades { get; set; } = new List<Upgrades>();
    }
}