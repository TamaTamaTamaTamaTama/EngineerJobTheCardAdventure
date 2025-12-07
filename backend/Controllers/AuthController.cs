using backend.DTOs;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ILogger<AuthController> _logger;
        private readonly Microsoft.AspNetCore.Antiforgery.IAntiforgery _antiforgery;
        private readonly IWebHostEnvironment _env;

        public AuthController(IAuthService authService, ILogger<AuthController> logger, Microsoft.AspNetCore.Antiforgery.IAntiforgery antiforgery, IWebHostEnvironment env)
        {
            _authService = authService;
            _logger = logger;
            _antiforgery = antiforgery;
            _env = env;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _authService.RegisterAsync(model);

            if (result.Succeeded)
                return Ok(new { message = "User registered successfully" });

            return BadRequest(new { errors = result.Errors });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _authService.LoginAsync(model);

            if (!result.Succeeded)
                return Unauthorized(new { message = result.Errors.FirstOrDefault() ?? "Login failed" });


            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = !_env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Expires = result.Data?.Expiration ?? DateTimeOffset.UtcNow.AddHours(24),
                MaxAge = (result.Data?.Expiration ?? DateTimeOffset.UtcNow.AddHours(24)) - DateTimeOffset.UtcNow,
                Path = "/"
            };

            var tokenValue = result.Data?.Token ?? string.Empty;
            Response.Cookies.Append("authToken", tokenValue, cookieOptions);

            var tokens = _antiforgery.GetAndStoreTokens(HttpContext);
            var xsrfCookieOptions = new CookieOptions
            {
                HttpOnly = false,
                Secure = !_env.IsDevelopment(),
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
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var result = await _authService.ValidateTokenAsync(userId);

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
                Secure = !_env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });

            Response.Cookies.Delete("XSRF-TOKEN", new CookieOptions
            {
                HttpOnly = false,
                Secure = !_env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });

            return Ok(new { message = "Logged out successfully" });
        }
    }
}