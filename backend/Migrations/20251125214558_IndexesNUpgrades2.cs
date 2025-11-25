using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class IndexesNUpgrades2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP INDEX IF EXISTS \"IX_UserInventories_UserId_CardPackId\";");
            migrationBuilder.Sql("DROP INDEX IF EXISTS \"IX_UserCollections_UserId_CardId\";");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "UserUpgrades");

            migrationBuilder.DropColumn(
                name: "ExpiresAt",
                table: "UserUpgrades");

            migrationBuilder.DropColumn(
                name: "Metadata",
                table: "UserUpgrades");

            migrationBuilder.DropColumn(
                name: "PurchasedAt",
                table: "UserUpgrades");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "UserUpgrades");

            migrationBuilder.AddColumn<int>(
                name: "PreviousUpgradeId",
                table: "Upgrades",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Upgrades_PreviousUpgradeId",
                table: "Upgrades",
                column: "PreviousUpgradeId");

            migrationBuilder.AddForeignKey(
                name: "FK_Upgrades_Upgrades_PreviousUpgradeId",
                table: "Upgrades",
                column: "PreviousUpgradeId",
                principalTable: "Upgrades",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Upgrades_Upgrades_PreviousUpgradeId",
                table: "Upgrades");

            migrationBuilder.DropIndex(
                name: "IX_Upgrades_PreviousUpgradeId",
                table: "Upgrades");

            migrationBuilder.DropColumn(
                name: "PreviousUpgradeId",
                table: "Upgrades");

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "CreatedAt",
                table: "UserUpgrades",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTimeOffset(new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)));

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "ExpiresAt",
                table: "UserUpgrades",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Metadata",
                table: "UserUpgrades",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "PurchasedAt",
                table: "UserUpgrades",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "UpdatedAt",
                table: "UserUpgrades",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTimeOffset(new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)));

            migrationBuilder.CreateIndex(
                name: "IX_UserInventories_UserId_CardPackId",
                table: "UserInventories",
                columns: new[] { "UserId", "CardPackId" });

            migrationBuilder.CreateIndex(
                name: "IX_UserCollections_UserId_CardId",
                table: "UserCollections",
                columns: new[] { "UserId", "CardId" });
        }
    }
}
