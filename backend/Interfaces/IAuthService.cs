using backend.DTOs;
using backend.Models;

namespace backend.Interfaces
{
    public interface IAuthService
    {
        Task<ServiceResult<LoginResultDto>> LoginAsync(LoginDto loginDto);
        Task<ServiceResult> RegisterAsync(RegisterDto registerDto);
        Task<ServiceResult<UserDto>> ValidateTokenAsync(string userId);
        Task<ServiceResult> LogoutAsync(string userId);
    }
}