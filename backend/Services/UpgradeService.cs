using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class UpgradeService: IUpgradeService
    {
            private readonly AppDbContext _context;

        public UpgradeService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<AllUpgradesDTO> GetAllUpgradesAsync()
        {
            var upgrades = await _context.Upgrades.ToListAsync();
            return new AllUpgradesDTO { Upgrades = upgrades };
        }
    }
}