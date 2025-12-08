using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace backend.Helpers
{
    public static class UserNameIdentifierHelper
    {
        public static string? GetUserId(this ClaimsPrincipal? user)
        {
            if (user == null) return null;
            var claim = user.FindFirst(ClaimTypes.NameIdentifier) ?? user.FindFirst("id");
            return claim?.Value;
        }
        public static string? GetUserId(this ControllerBase controller)
        {
            return controller?.User.GetUserId();
        }
    }
}
