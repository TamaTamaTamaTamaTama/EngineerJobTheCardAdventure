using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class RevampedRarityPercentages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PackRarityProbabilities_Rarities_RarityId",
                table: "PackRarityProbabilities");

            migrationBuilder.DropIndex(
                name: "IX_PackRarityProbabilities_RarityId",
                table: "PackRarityProbabilities");

            migrationBuilder.DropColumn(
                name: "RarityId",
                table: "PackRarityProbabilities");

            migrationBuilder.RenameColumn(
                name: "ProbabilityPercentage",
                table: "PackRarityProbabilities",
                newName: "RarePercentage");

            migrationBuilder.AddColumn<double>(
                name: "CommonPercentage",
                table: "PackRarityProbabilities",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "EpicPercentage",
                table: "PackRarityProbabilities",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "ExaltedPercentage",
                table: "PackRarityProbabilities",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "LegendaryPercentage",
                table: "PackRarityProbabilities",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CommonPercentage",
                table: "PackRarityProbabilities");

            migrationBuilder.DropColumn(
                name: "EpicPercentage",
                table: "PackRarityProbabilities");

            migrationBuilder.DropColumn(
                name: "ExaltedPercentage",
                table: "PackRarityProbabilities");

            migrationBuilder.DropColumn(
                name: "LegendaryPercentage",
                table: "PackRarityProbabilities");

            migrationBuilder.RenameColumn(
                name: "RarePercentage",
                table: "PackRarityProbabilities",
                newName: "ProbabilityPercentage");

            migrationBuilder.AddColumn<int>(
                name: "RarityId",
                table: "PackRarityProbabilities",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_PackRarityProbabilities_RarityId",
                table: "PackRarityProbabilities",
                column: "RarityId");

            migrationBuilder.AddForeignKey(
                name: "FK_PackRarityProbabilities_Rarities_RarityId",
                table: "PackRarityProbabilities",
                column: "RarityId",
                principalTable: "Rarities",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
