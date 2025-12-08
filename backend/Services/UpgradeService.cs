using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Interfaces;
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

        public async Task<AllUpgradesDTO> GetAllUpgradesAsync(string? userId = null)
        {
            var upgrades = await _context.Upgrades.ToListAsync();
            List<UserUpgrades> userUpgrades;
            if (!string.IsNullOrEmpty(userId))
            {
                userUpgrades = await _context.UserUpgrades
                    .Where(uu => uu.UserId == userId)
                    .ToListAsync();
            }
            else
            {
                userUpgrades = new List<UserUpgrades>();
            }

            var upgradeList = upgrades.Select(upgrade => new UpgradeEntryDTO
            {
                Upgrade = upgrade,
                IsOwned = userUpgrades.Any(uu => uu.UpgradeId == upgrade.Id && uu.IsOwned)
            }).ToList();

            return new AllUpgradesDTO { Upgrades = upgradeList };
        }

        public async Task<UpgradePurchaseResultDTO?> PurchaseUpgradeAsync(string userId, int upgradeId)
        {
            var user = await _context.Users.FindAsync(userId);
            var upgrade = await _context.Upgrades.FindAsync(upgradeId);

            if (user == null || upgrade == null)
                return null;

            var existing = await _context.UserUpgrades.FirstOrDefaultAsync(u => u.UserId == userId && u.UpgradeId == upgradeId);
            if (existing != null && existing.IsOwned)
            {
                return new UpgradePurchaseResultDTO
                {
                    Owned = true,
                    NewCoinBalance = user.TotalCoins,
                    NewGoldPerClick = user.GoldPerClick,
                    Message = "Already owned"
                };
            }

            if (user.TotalCoins < upgrade.Cost)
                return null;

            user.TotalCoins -= upgrade.Cost;

            if (existing == null)
            {
                existing = new UserUpgrades
                {
                    UserId = userId,
                    UpgradeId = upgradeId,
                    IsOwned = true
                };
                _context.UserUpgrades.Add(existing);
            }
            else
            {
                existing.IsOwned = true;
                _context.UserUpgrades.Update(existing);
            }

            switch (upgrade.Update)
            {
                case UpgradeType.Gold:
                    user.GoldPerClick += upgrade.Impact;
                    break;
                case UpgradeType.Progress:
                    user.ProgressPerClick += upgrade.Impact;
                    break;
                default:
                    break;
            }

            await _context.SaveChangesAsync();

            return new UpgradePurchaseResultDTO
            {
                Owned = true,
                NewCoinBalance = user.TotalCoins,
                NewGoldPerClick = user.GoldPerClick,
                NewProgressPerClick = user.ProgressPerClick,
                Message = "Upgrade purchased"
            };
        }

        public async Task<Upgrades> CreateUpgradeAsync(AdminUpgradeRequest request)
        {
            var upgrade = new Upgrades
            {
                Name = request.Name,
                Cost = request.Cost,
                Impact = request.Impact,
                Update = Enum.TryParse<UpgradeType>(request.Update, out var t) ? t : UpgradeType.Gold,
            };

            upgrade.Description = GenerateDescription(upgrade);
            _context.Upgrades.Add(upgrade);
            await _context.SaveChangesAsync();
            return upgrade;
        }

        public async Task<Upgrades?> UpdateUpgradeAsync(int id, AdminUpgradeRequest request)
        {
            var existing = await _context.Upgrades.FindAsync(id);
            if (existing == null) return null;

            existing.Name = request.Name;
            existing.Cost = request.Cost;
            existing.Impact = request.Impact;
            existing.Update = Enum.TryParse<UpgradeType>(request.Update, out var t) ? t : UpgradeType.Gold;
            existing.Description = GenerateDescription(existing);

            _context.Upgrades.Update(existing);
            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeleteUpgradeAsync(int id)
        {
            var existing = await _context.Upgrades.FindAsync(id);
            if (existing == null) return false;
            _context.Upgrades.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Upgrades?> GetUpgradeByIdAsync(int id)
        {
            return await _context.Upgrades.FindAsync(id);
        }

        private string GenerateDescription(Upgrades upgrade)
        {
            switch (upgrade.Update)
            {
                case UpgradeType.Gold:
                    return $"You will gain +{upgrade.Impact} Gold per click.";
                case UpgradeType.Progress:
                    return $"You will gain +{upgrade.Impact}% Progress per click.";
                default:
                    return upgrade.Description ?? string.Empty;
            }
        }
    }
}