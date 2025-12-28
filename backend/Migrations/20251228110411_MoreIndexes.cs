using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class MoreIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP INDEX IF EXISTS \"IX_UserInventories_UserId\";");
            migrationBuilder.Sql("DROP INDEX IF EXISTS \"IX_UserCollections_UserId\";");

            migrationBuilder.CreateIndex(
                name: "IX_UserInventories_UserId_CardPackId",
                table: "UserInventories",
                columns: new[] { "UserId", "CardPackId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserCollections_UserId_CardId",
                table: "UserCollections",
                columns: new[] { "UserId", "CardId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_UserInventories_UserId_CardPackId",
                table: "UserInventories");

            migrationBuilder.DropIndex(
                name: "IX_UserCollections_UserId_CardId",
                table: "UserCollections");

            migrationBuilder.CreateIndex(
                name: "IX_UserInventories_UserId",
                table: "UserInventories",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_UserCollections_UserId",
                table: "UserCollections",
                column: "UserId");
        }
    }
}
