using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class SavingProgressRandomANDNewUpgradeTypes4 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Update",
                table: "Upgrades",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValueSql: "'Gold'",
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20,
                oldDefaultValue: "Gold");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Update",
                table: "Upgrades",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Gold",
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20,
                oldDefaultValueSql: "'Gold'");
        }
    }
}
