using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class RevampedPityTimers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PityTimers_Rarities_RarityId",
                table: "PityTimers");

            migrationBuilder.DropIndex(
                name: "IX_PityTimers_RarityId",
                table: "PityTimers");

            migrationBuilder.RenameColumn(
                name: "RarityId",
                table: "PityTimers",
                newName: "RareMaxCount");

            migrationBuilder.RenameColumn(
                name: "MaxCount",
                table: "PityTimers",
                newName: "RareCounter");

            migrationBuilder.RenameColumn(
                name: "Counter",
                table: "PityTimers",
                newName: "LegendaryMaxCount");

            migrationBuilder.AddColumn<int>(
                name: "CommonCounter",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "CommonMaxCount",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "EpicCounter",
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
                name: "ExaltedCounter",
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
                name: "LegendaryCounter",
                table: "PityTimers",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CommonCounter",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "CommonMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "EpicCounter",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "EpicMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "ExaltedCounter",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "ExaltedMaxCount",
                table: "PityTimers");

            migrationBuilder.DropColumn(
                name: "LegendaryCounter",
                table: "PityTimers");

            migrationBuilder.RenameColumn(
                name: "RareMaxCount",
                table: "PityTimers",
                newName: "RarityId");

            migrationBuilder.RenameColumn(
                name: "RareCounter",
                table: "PityTimers",
                newName: "MaxCount");

            migrationBuilder.RenameColumn(
                name: "LegendaryMaxCount",
                table: "PityTimers",
                newName: "Counter");

            migrationBuilder.CreateIndex(
                name: "IX_PityTimers_RarityId",
                table: "PityTimers",
                column: "RarityId");

            migrationBuilder.AddForeignKey(
                name: "FK_PityTimers_Rarities_RarityId",
                table: "PityTimers",
                column: "RarityId",
                principalTable: "Rarities",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
