using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class DefaultValuesForImages2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "ImagePath",
                table: "Cards",
                type: "text",
                nullable: false,
                defaultValue: "placeholderCard.jpg",
                oldClrType: typeof(string),
                oldType: "text",
                oldDefaultValue: "placeholder.jpg");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "ImagePath",
                table: "Cards",
                type: "text",
                nullable: false,
                defaultValue: "placeholder.jpg",
                oldClrType: typeof(string),
                oldType: "text",
                oldDefaultValue: "placeholderCard.jpg");
        }
    }
}
