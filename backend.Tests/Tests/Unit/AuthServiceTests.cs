using backend.DTOs;
using backend.Models;
using backend.Services;
using FluentAssertions;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace Backend.Tests.Unit
{
    public class AuthServiceTests
    {
        private static Mock<UserManager<User>> CreateMockUserManager()
        {
            var store = new Mock<IUserStore<User>>();
            var mgr = new Mock<UserManager<User>>(store.Object, null, null, null, null, null, null, null, null);
            return mgr;
        }

        private static Mock<SignInManager<User>> CreateMockSignInManager(Mock<UserManager<User>> userManager)
        {
            var claimsFactory = new Mock<IUserClaimsPrincipalFactory<User>>();
            var contextAccessor = new Mock<Microsoft.AspNetCore.Http.IHttpContextAccessor>();
            var options = Microsoft.Extensions.Options.Options.Create(new IdentityOptions());
            var logger = new Mock<ILogger<SignInManager<User>>>();
            var schemes = new Mock<IAuthenticationSchemeProvider>();
            var confirmation = new Mock<IUserConfirmation<User>>();

            var signIn = new Mock<SignInManager<User>>(userManager.Object, contextAccessor.Object, claimsFactory.Object, options, logger.Object, schemes.Object, confirmation.Object);
            return signIn;
        }

        [Fact]
        public async Task RegisterAsync_ReturnsFailure_WhenCreateFails()
        {
            var um = CreateMockUserManager();
            um.Setup(x => x.CreateAsync(It.IsAny<User>(), It.IsAny<string>()))
                .ReturnsAsync(IdentityResult.Failed(new IdentityError { Description = "Bad password" }));

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new RegisterDto { Email = "a@b.com", Username = "u", Password = "p" };
            var result = await svc.RegisterAsync(dto);

            result.Succeeded.Should().BeFalse();
            result.Errors.Should().ContainSingle(e => e.Contains("Bad password"));
        }

        [Fact]
        public async Task RegisterAsync_ReturnsSuccess_WhenCreateSucceeds()
        {
            var um = CreateMockUserManager();
            um.Setup(x => x.CreateAsync(It.IsAny<User>(), It.IsAny<string>()))
                .ReturnsAsync(IdentityResult.Success);
            um.Setup(x => x.AddToRoleAsync(It.IsAny<User>(), It.IsAny<string>()))
                .ReturnsAsync(IdentityResult.Success);

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new RegisterDto { Email = "a@b.com", Username = "u", Password = "p" };
            var result = await svc.RegisterAsync(dto);

            Console.WriteLine($"AuthService.Login errors: {string.Join(';', result.Errors)}");
            result.Succeeded.Should().BeTrue($"Errors: {string.Join(';', result.Errors)}");
        }

        [Fact]
        public async Task LoginAsync_ReturnsFailure_WhenUserNotFound()
        {
            var um = CreateMockUserManager();
            um.Setup(x => x.FindByEmailAsync(It.IsAny<string>())).ReturnsAsync((User?)null);

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new LoginDto { Email = "noone@x.com", Password = "p" };
            var result = await svc.LoginAsync(dto);

            result.Succeeded.Should().BeFalse();
            result.Errors.Should().ContainSingle(e => e.Contains("Invalid email or password"));
        }

        [Fact]
        public async Task LoginAsync_ReturnsFailure_WhenPasswordInvalid()
        {
            var user = new User { Id = "u1", Email = "a@b.com", UserName = "u1" };

            var um = CreateMockUserManager();
            um.Setup(x => x.FindByEmailAsync(It.IsAny<string>())).ReturnsAsync(user);

            var sm = CreateMockSignInManager(um);
            sm.Setup(x => x.CheckPasswordSignInAsync(It.IsAny<User>(), It.IsAny<string>(), false))
                .ReturnsAsync(Microsoft.AspNetCore.Identity.SignInResult.Failed);

            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new LoginDto { Email = "a@b.com", Password = "bad" };
            var result = await svc.LoginAsync(dto);

            result.Succeeded.Should().BeFalse();
            result.Errors.Should().ContainSingle(e => e.Contains("Invalid email or password"));
        }

        [Fact]
        public async Task LoginAsync_ReturnsSuccess_WhenCredentialsValid()
        {
            var user = new User { Id = "u2", Email = "ok@x.com", UserName = "okuser" };

            var um = CreateMockUserManager();
            um.Setup(x => x.FindByEmailAsync(It.IsAny<string>())).ReturnsAsync(user);
            um.Setup(x => x.GetRolesAsync(It.IsAny<User>())).ReturnsAsync(new List<string> { "User" });

            var sm = CreateMockSignInManager(um);
            sm.Setup(x => x.CheckPasswordSignInAsync(It.IsAny<User>(), It.IsAny<string>(), false))
                .ReturnsAsync(Microsoft.AspNetCore.Identity.SignInResult.Success);

            var jwtSection = new Mock<IConfigurationSection>();
            jwtSection.Setup(s => s["SecretKey"]).Returns("supersecretkeysupersecretkey123456");
            jwtSection.Setup(s => s["Issuer"]).Returns("iss");
            jwtSection.Setup(s => s["Audience"]).Returns("aud");
            jwtSection.Setup(s => s["ExpiryInMinutes"]).Returns("60");

            var config = new Mock<IConfiguration>();
            config.Setup(c => c.GetSection("JwtSettings")).Returns(jwtSection.Object);
            config.Setup(c => c["JwtSettings:ExpiryInMinutes"]).Returns("60");

            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new LoginDto { Email = "ok@x.com", Password = "p" };
            var result = await svc.LoginAsync(dto);
            
            result.Succeeded.Should().BeTrue();
            var val = result.Data;
            val.Should().NotBeNull();
            val!.Email.Should().Be(user.Email);
            val.Roles.Should().Contain("User");
            val.Token.Should().NotBeNullOrWhiteSpace();
        }

        [Fact]
        public async Task ValidateTokenAsync_ReturnsFailure_WhenUserMissing()
        {
            var um = CreateMockUserManager();
            um.Setup(x => x.FindByIdAsync(It.IsAny<string>())).ReturnsAsync((User?)null);

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var result = await svc.ValidateTokenAsync("no-id");

            result.Succeeded.Should().BeFalse();
            result.Errors.Should().ContainSingle(e => e.Contains("User not found"));
        }

        [Fact]
        public async Task ValidateTokenAsync_ReturnsSuccess_WhenUserExists()
        {
            var user = new User { Id = "u-val", Email = "v@x.com", UserName = "vuser" };

            var um = CreateMockUserManager();
            um.Setup(x => x.FindByIdAsync(It.IsAny<string>())).ReturnsAsync(user);
            um.Setup(x => x.GetRolesAsync(It.IsAny<User>())).ReturnsAsync(new List<string> { "Admin" });

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var result = await svc.ValidateTokenAsync(user.Id);

            result.Succeeded.Should().BeTrue();
            var val = result.Data;
            val.Should().NotBeNull();
            val!.Email.Should().Be(user.Email);
            val.Roles.Should().Contain("Admin");
        }

        [Fact]
        public async Task RegisterAsync_ReturnsSuccess_EvenIfAddToRoleThrows()
        {
            var um = CreateMockUserManager();
            um.Setup(x => x.CreateAsync(It.IsAny<User>(), It.IsAny<string>()))
                .ReturnsAsync(IdentityResult.Success);
            um.Setup(x => x.AddToRoleAsync(It.IsAny<User>(), It.IsAny<string>()))
                .ThrowsAsync(new Exception("role fail"));

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new RegisterDto { Email = "a@b.com", Username = "u", Password = "p" };
            var result = await svc.RegisterAsync(dto);

            result.Succeeded.Should().BeTrue();
        }

        [Fact]
        public async Task RegisterAsync_ReturnsFailure_WhenCreateThrows()
        {
            var um = CreateMockUserManager();
            um.Setup(x => x.CreateAsync(It.IsAny<User>(), It.IsAny<string>()))
                .ThrowsAsync(new Exception("boom"));

            var sm = CreateMockSignInManager(um);
            var config = new Mock<IConfiguration>();
            var logger = new Mock<ILogger<AuthService>>();

            var svc = new AuthService(um.Object, sm.Object, config.Object, logger.Object);

            var dto = new RegisterDto { Email = "a@b.com", Username = "u", Password = "p" };
            var result = await svc.RegisterAsync(dto);

            result.Succeeded.Should().BeFalse();
        }
    }
}
