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

namespace Backend.Tests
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
            var options = Microsoft.Extensions.Options.Options.Create(new Microsoft.AspNetCore.Identity.IdentityOptions());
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

            result.Succeeded.Should().BeTrue();
        }
    }
}
