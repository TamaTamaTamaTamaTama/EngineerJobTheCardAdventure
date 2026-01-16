using backend.DTOs;
using backend.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend.Helpers;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController(IAuthService authService, Microsoft.AspNetCore.Antiforgery.IAntiforgery antiforgery, IWebHostEnvironment env) : ControllerBase
    {

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await authService.RegisterAsync(model);

            if (result.Succeeded)
                return Ok(new { message = "User registered successfully" });

            return BadRequest(new { errors = result.Errors });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await authService.LoginAsync(model);

            if (!result.Succeeded)
                return Unauthorized(new { message = result.Errors.FirstOrDefault() ?? "Login failed" });


            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = !env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Expires = result.Data?.Expiration ?? DateTimeOffset.UtcNow.AddHours(24),
                MaxAge = (result.Data?.Expiration ?? DateTimeOffset.UtcNow.AddHours(24)) - DateTimeOffset.UtcNow,
                Path = "/"
            };

            var tokenValue = result.Data?.Token ?? string.Empty;
            Response.Cookies.Append("authToken", tokenValue, cookieOptions);

            var tokens = antiforgery.GetAndStoreTokens(HttpContext);
            var xsrfCookieOptions = new CookieOptions
            {
                HttpOnly = false,
                Secure = !env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = cookieOptions.Expires,
                MaxAge = cookieOptions.MaxAge
            };

            Response.Cookies.Append("XSRF-TOKEN", tokens.RequestToken ?? string.Empty, xsrfCookieOptions);

            return Ok(new
            {
                email = result.Data?.Email,
                username = result.Data?.Username,
                expiration = result.Data?.Expiration,
                roles = result.Data?.Roles
            });
        }


        [HttpGet("validate")]
        [Authorize]
        public async Task<IActionResult> ValidateToken()
        {
            var userId = User.GetUserId();

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var result = await authService.ValidateTokenAsync(userId);

            if (result.Succeeded)
                return Ok(result.Data);

            return Unauthorized();
        }
        
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            Response.Cookies.Delete("authToken", new CookieOptions
            {
                HttpOnly = true,
                Secure = !env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });

            Response.Cookies.Delete("XSRF-TOKEN", new CookieOptions
            {
                HttpOnly = false,
                Secure = !env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });

            return Ok(new { message = "Logged out successfully" });
        }
    }
}