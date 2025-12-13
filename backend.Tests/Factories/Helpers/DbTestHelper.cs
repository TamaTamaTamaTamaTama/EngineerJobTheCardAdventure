using backend.Data;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Backend.Tests.Factories
{
    public static class DbTestHelper
    {
        public static async Task<AppDbContext> CreateSqliteContextAsync()
        {
            var connection = new SqliteConnection("DataSource=:memory:");
            await connection.OpenAsync();
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseSqlite(connection)
                .Options;
            var ctx = new AppDbContext(options);
            await ctx.Database.EnsureCreatedAsync();
            return ctx;
        }
    }
}
