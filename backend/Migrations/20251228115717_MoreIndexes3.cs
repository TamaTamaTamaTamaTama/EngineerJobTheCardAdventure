using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class MoreIndexes3 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_PityTimers_UserId_CardPackId",
                table: "PityTimers");

            migrationBuilder.CreateIndex(
                name: "IX_PityTimers_UserId_CardPackId",
                table: "PityTimers",
                columns: new[] { "UserId", "CardPackId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_PityTimers_UserId_CardPackId",
                table: "PityTimers");

            migrationBuilder.CreateIndex(
                name: "IX_PityTimers_UserId_CardPackId",
                table: "PityTimers",
                columns: new[] { "UserId", "CardPackId" });
        }
    }
}
