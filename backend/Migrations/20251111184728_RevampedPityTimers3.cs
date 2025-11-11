using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class RevampedPityTimers3 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PityTimerThresholdCommon",
                table: "CardPacks",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PityTimerThresholdEpic",
                table: "CardPacks",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PityTimerThresholdExalted",
                table: "CardPacks",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PityTimerThresholdLegendary",
                table: "CardPacks",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PityTimerThresholdRare",
                table: "CardPacks",
                type: "integer",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PityTimerThresholdCommon",
                table: "CardPacks");

            migrationBuilder.DropColumn(
                name: "PityTimerThresholdEpic",
                table: "CardPacks");

            migrationBuilder.DropColumn(
                name: "PityTimerThresholdExalted",
                table: "CardPacks");

            migrationBuilder.DropColumn(
                name: "PityTimerThresholdLegendary",
                table: "CardPacks");

            migrationBuilder.DropColumn(
                name: "PityTimerThresholdRare",
                table: "CardPacks");
        }
    }
}
