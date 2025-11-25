using backend.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace backend.Data
{
    public class AppDbContext : IdentityDbContext<User>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        public DbSet<CardPack> CardPacks { get; set; } = null!;
        public DbSet<UserInventory> UserInventories { get; set; } = null!;
        public DbSet<UserCollections> UserCollections { get; set; } = null!;
        public DbSet<Tribe> Tribes { get; set; } = null!;
        public DbSet<Rarity> Rarities { get; set; } = null!;
        public DbSet<PackRarityProbabilities> PackRarityProbabilities { get; set; } = null!;
        public DbSet<PityTimer> PityTimers { get; set; } = null!;
        public DbSet<Card> Cards { get; set; } = null!;
        public DbSet<UserUpgrades> UserUpgrades { get; set; } = null!;

        public DbSet<Upgrades> Upgrades { get; set; } = null!;
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.Property(e => e.CreatedAt)
                    .HasDefaultValueSql("NOW()");

                entity.Property(e => e.UpdatedAt)
                    .HasDefaultValueSql("NOW()");
            });

            modelBuilder.Entity<Card>(entity =>
           {
               entity.Property(e => e.ImagePath)
                   .HasDefaultValue("placeholderCard.jpg");
           });
            
            modelBuilder.Entity<CardPack>(entity =>
           {
               entity.Property(e => e.ImagePath)
                   .HasDefaultValue("placeholder.jpg");
           });

            modelBuilder.Entity<PityTimer>()
                .HasIndex(p => new { p.UserId, p.CardPackId });

            modelBuilder.Entity<PackRarityProbabilities>()
                .HasIndex(p => p.CardPackId);
           modelBuilder.Entity<Upgrades>()
                .Property(u => u.Type)
                .HasConversion<string>()
                .HasMaxLength(256);
            modelBuilder.Entity<UserUpgrades>()
                .HasIndex(u => new { u.UserId, u.UpgradeId })
                .IsUnique();
            modelBuilder.Entity<Upgrades>()
                .HasIndex(u => u.PreviousUpgradeId);
        }
    }
}