using backend.DTOs;
using backend.Models;

namespace backend.Services.Interfaces
{
    public interface IAuthService
    {
        Task<ServiceResult<AuthResponseDto>> LoginAsync(LoginDto loginDto);
        Task<ServiceResult> RegisterAsync(RegisterDto registerDto);
        Task<ServiceResult<UserDto>> ValidateTokenAsync(string userId);
        Task<ServiceResult> LogoutAsync(string userId);
    }
}