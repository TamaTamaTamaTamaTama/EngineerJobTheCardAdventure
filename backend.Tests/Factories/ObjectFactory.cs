using backend.Models;
using Bogus;

namespace Backend.Tests.Factories
{
    public static class ObjectFactory
    {
        static ObjectFactory()
        {
            Randomizer.Seed = new Random(12345);
        }
    
        private static readonly List<Tribe> _tribes = new()
        {
            new Tribe { Id = 1, Name = "Vampire" },
            new Tribe { Id = 2, Name = "Drowned" },
            new Tribe { Id = 3, Name = "Unsundered" },
            new Tribe { Id = 4, Name = "Sundered" },
            new Tribe { Id = 5, Name = "Vessel" },
            new Tribe { Id = 6, Name = "Monstrous" },
            new Tribe { Id = 7, Name = "Mortal" },
            new Tribe { Id = 8, Name = "Sealed Relic" },
            new Tribe { Id = 9, Name = "Unsealed Warlord" },
            new Tribe { Id = 10, Name = "Spirit" }
        };

        
        private static readonly List<Rarity> _rarities = new()
        {
            new Rarity { Id = 1, Name = "Common", CraftingCost = 20, DisenchantGold = 40, DisenchantDust = 5 },
            new Rarity { Id = 2, Name = "Rare", CraftingCost = 80, DisenchantGold = 160, DisenchantDust = 20 },
            new Rarity { Id = 3, Name = "Epic", CraftingCost = 320, DisenchantGold = 640, DisenchantDust = 80 },
            new Rarity { Id = 4, Name = "Legendary", CraftingCost = 1280, DisenchantGold = 2560, DisenchantDust = 320 },
            new Rarity { Id = 5, Name = "Exalted", CraftingCost = 5120, DisenchantGold = 10240, DisenchantDust = 1600 }
        };

  
        public static Rarity GetRarity(string name) => 
            _rarities.FirstOrDefault(r => r.Name.Equals(name, StringComparison.OrdinalIgnoreCase)) 
            ?? throw new KeyNotFoundException($"Rarity '{name}' not found");

        public static Tribe GetTribe(string name) => 
            _tribes.FirstOrDefault(t => t.Name.Equals(name, StringComparison.OrdinalIgnoreCase)) 
            ?? throw new KeyNotFoundException($"Tribe '{name}' not found");

        public static User CreateUser(Action<User>? customize = null)
        {
            var user = new Faker<User>()
                .RuleFor(u => u.Id, f => f.Random.String(1, 10000))
                .RuleFor(u => u.UserName, f => f.Internet.UserName())
                .RuleFor(u => u.Email, (f, u) => f.Internet.Email(u.UserName))
                .RuleFor(u => u.EmailConfirmed, _ => true)
                .RuleFor(u => u.CreatedAt, f => f.Date.Past())
                .RuleFor(u => u.TotalCoins, f => f.Random.Int(0, 5000))
                .Generate();

            customize?.Invoke(user);
            return user;
        }

        public static CardPack CreateCardPack(Action<CardPack>? customize = null)
        {
            var pack = new Faker<CardPack>()
                .RuleFor(p => p.Id, f => f.Random.Int(1, 10000))
                .RuleFor(p => p.Name, f => f.Commerce.ProductName() + " Pack")
                .RuleFor(p => p.Price, f => int.Parse(f.Commerce.Price(50, 500, 0)))
                .RuleFor(p => p.CardsInside, _ => 5)
                .RuleFor(p => p.IsAvailable, _ => true)
                .Generate();

            customize?.Invoke(pack);

  
            if (string.IsNullOrWhiteSpace(pack.ImagePath))
            {
                var normalized = NormalizeForPath(pack.Name ?? "pack");
                pack.ImagePath = $"/Images/CardPackCovers/{normalized}.jpg";
            }

            return pack;
        }

        public static Card CreateCard(Action<Card>? customize = null, CardPack? pack = null, Rarity? specificRarity = null, Tribe? specificTribe = null, string? imagePath = null)
        {
          
            var r = specificRarity ?? new Faker().PickRandom(_rarities);
            
        
            var t = specificTribe ?? new Faker().PickRandom(_tribes);

            var p = pack ?? CreateCardPack();

    
            var card = new Faker<Card>()
                .RuleFor(c => c.Id, f => f.Random.Int(1, 10000))
                .RuleFor(c => c.Name, f => f.Commerce.ProductAdjective() + " " + f.Commerce.Product())
                .RuleFor(c => c.Description, f => f.Lorem.Sentence())
                .RuleFor(c => c.Attack, f => f.Random.Int(1, 10))
                .RuleFor(c => c.Health, f => f.Random.Int(1, 20))
                .RuleFor(c => c.ManaCost, f => f.Random.Int(1, 10))
                .RuleFor(c => c.ImagePath, _ => imagePath ?? GenerateCardImagePath(p))
           
                .RuleFor(c => c.RarityId, _ => r.Id)
                .RuleFor(c => c.Rarity, _ => r)

               
                .RuleFor(c => c.TribeId, _ => t.Id)
                .RuleFor(c => c.Tribe, _ => t)

               
                .RuleFor(c => c.CardPackId, _ => p.Id)
                .RuleFor(c => c.CardPack, _ => p)
                .Generate();

            customize?.Invoke(card);
            return card;
        }

        public static List<Card> CreateCardsForPack(CardPack pack, int count = 5)
        {
            var list = new List<Card>();
            for (int i = 0; i < count; i++)
            {
                var img = $"/Images/Cards/{NormalizeForPath(pack.Name ?? "pack")}-card-{i + 1}.jpg";
                list.Add(CreateCard(pack: pack, imagePath: img));
            }
            return list;
        }
        
        private static string NormalizeForPath(string name)
        {
            if (string.IsNullOrWhiteSpace(name)) return "unnamed";
            var lowered = name.ToLowerInvariant();
            var chars = lowered.Select(c => (char.IsLetterOrDigit(c) || c == '-') ? c : (c == ' ' ? '-' : '-')).ToArray();
            var s = new string(chars);
            while (s.Contains("--")) s = s.Replace("--", "-");
            return s.Trim('-');
        }

        private static string GenerateCardImagePath(CardPack pack)
        {
            var normalized = NormalizeForPath(pack.Name ?? "pack");
            var suffix = Guid.NewGuid().ToString("N").Substring(0, 8);
            return $"/Images/Cards/{normalized}-card-{suffix}.jpg";
        }

      
        public static PackRarityProbabilities CreatePackRarityProbabilities(
            CardPack? pack = null, 
            double? commonPercentage = null, 
            double? rarePercentage = null, 
            double? epicPercentage = null, 
            double? exaltedPercentage = null, 
            double? legendaryPercentage = null, 
            Action<PackRarityProbabilities>? customize = null)
        {
            var p = pack ?? CreateCardPack();
            var probs = new PackRarityProbabilities
            {
                CardPackId = p.Id,
                CardPack = p,
                CommonPercentage = commonPercentage ?? 0.0,
                RarePercentage = rarePercentage ?? 0.0,
                EpicPercentage = epicPercentage ?? 0.0,
                ExaltedPercentage = exaltedPercentage ?? 0.0,
                LegendaryPercentage = legendaryPercentage ?? 0.0
            };

            customize?.Invoke(probs);
            return probs;
        }

        public static PityTimer CreatePityTimer(User? user = null, CardPack? pack = null,
            int? commonCounter = null,
            int? rareCounter = null,
            int? epicCounter = null,
            int? exaltedCounter = null,
            int? legendaryCounter = null,
            Action<PityTimer>? customize = null)
        {
            var u = user ?? CreateUser();
            var p = pack ?? CreateCardPack();

            var timer = new PityTimer
            {
                UserId = u.Id,
                User = u,
                CardPackId = p.Id,
                CardPack = p,
                CommonCounter = commonCounter ?? 0,
                RareCounter = rareCounter ?? 0,
                EpicCounter = epicCounter ?? 0,
                ExaltedCounter = exaltedCounter ?? 0,
                LegendaryCounter = legendaryCounter ?? 0
            };

            customize?.Invoke(timer);
            return timer;
        }


        public static UserInventory CreateUserInventory(User user, CardPack pack, int quantity = 1)
        {
            return new UserInventory { UserId = user.Id, CardPackId = pack.Id, Quantity = quantity };
        }

        public static UserCollections CreateUserCollections(User user, Card card, int quantity = 1)
        {
            return new UserCollections { UserId = user.Id, CardId = card.Id, Quantity = quantity };
        }

        public static Upgrades CreateUpgrade(Action<Upgrades>? customize = null)
        {
            var u = new Upgrades { Id = new Faker().Random.Int(1, 10000), Name = "Upgrade", Cost = 100, Impact = 1, Description = "desc", Update = UpgradeType.Gold };
            customize?.Invoke(u);
            return u;
        }

        public static UserUpgrades CreateUserUpgrade(User user, Upgrades upgrade, bool isOwned = true)
        {
            return new UserUpgrades { UserId = user.Id, UpgradeId = upgrade.Id, IsOwned = isOwned };
        }
    }
}