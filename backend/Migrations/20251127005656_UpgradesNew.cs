using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class UpgradesNew : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

            migrationBuilder.DropColumn(
                name: "Type",
                table: "Upgrades");

            migrationBuilder.AddColumn<int>(
                name: "Impact",
                table: "Upgrades",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Impact",
                table: "Upgrades");

            migrationBuilder.AddColumn<int>(
                name: "PreviousUpgradeId",
                table: "Upgrades",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Type",
                table: "Upgrades",
                type: "character varying(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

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
    }
}
