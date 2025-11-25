using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class IndexesNUpgrades : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_PityTimers_UserId",
                table: "PityTimers");

            migrationBuilder.AddColumn<long>(
                name: "GoldPerClick",
                table: "AspNetUsers",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.CreateTable(
                name: "Upgrades",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    Cost = table.Column<long>(type: "bigint", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    Type = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Upgrades", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "UserUpgrades",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false),
                    UpgradeId = table.Column<int>(type: "integer", nullable: false),
                    IsOwned = table.Column<bool>(type: "boolean", nullable: false),
                    Quantity = table.Column<int>(type: "integer", nullable: false),
                    PurchasedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ExpiresAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    Metadata = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserUpgrades", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserUpgrades_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserUpgrades_Upgrades_UpgradeId",
                        column: x => x.UpgradeId,
                        principalTable: "Upgrades",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserInventories_UserId_CardPackId",
                table: "UserInventories",
                columns: new[] { "UserId", "CardPackId" });

            migrationBuilder.CreateIndex(
                name: "IX_UserCollections_UserId_CardId",
                table: "UserCollections",
                columns: new[] { "UserId", "CardId" });

            migrationBuilder.CreateIndex(
                name: "IX_PityTimers_UserId_CardPackId",
                table: "PityTimers",
                columns: new[] { "UserId", "CardPackId" });

            migrationBuilder.CreateIndex(
                name: "IX_UserUpgrades_UpgradeId",
                table: "UserUpgrades",
                column: "UpgradeId");

            migrationBuilder.CreateIndex(
                name: "IX_UserUpgrades_UserId_UpgradeId",
                table: "UserUpgrades",
                columns: new[] { "UserId", "UpgradeId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserUpgrades");

            migrationBuilder.DropTable(
                name: "Upgrades");

            migrationBuilder.DropIndex(
                name: "IX_UserInventories_UserId_CardPackId",
                table: "UserInventories");

            migrationBuilder.DropIndex(
                name: "IX_UserCollections_UserId_CardId",
                table: "UserCollections");

            migrationBuilder.DropIndex(
                name: "IX_PityTimers_UserId_CardPackId",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "GoldPerClick",
                table: "AspNetUsers");

            migrationBuilder.CreateIndex(
                name: "IX_PityTimers_UserId",
                table: "PityTimers",
                column: "UserId");
        }
    }
}
