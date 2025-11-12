using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class TribeIDnowOptional : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Cards_Tribes_TribeId",
                table: "Cards");

            migrationBuilder.AlterColumn<int>(
                name: "TribeId",
                table: "Cards",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AddForeignKey(
                name: "FK_Cards_Tribes_TribeId",
                table: "Cards",
                column: "TribeId",
                principalTable: "Tribes",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Cards_Tribes_TribeId",
                table: "Cards");

            migrationBuilder.AlterColumn<int>(
                name: "TribeId",
                table: "Cards",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Cards_Tribes_TribeId",
                table: "Cards",
                column: "TribeId",
                principalTable: "Tribes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
