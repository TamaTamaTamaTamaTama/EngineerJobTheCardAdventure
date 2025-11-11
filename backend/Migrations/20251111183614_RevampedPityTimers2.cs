using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class RevampedPityTimers2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CommonMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "EpicMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "ExaltedMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "LegendaryMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "RareMaxCount",
                table: "PityTimers");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CommonMaxCount",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "EpicMaxCount",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "ExaltedMaxCount",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "LegendaryMaxCount",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "RareMaxCount",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }
    }
}
