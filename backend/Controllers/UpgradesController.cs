using backend.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{


    [ApiController]
    [Route("api/[controller]")]
    public class UpgradesController : ControllerBase
    {
        private readonly IUpgradeService _upgradeService;

        public UpgradesController(IUpgradeService upgradeService)
        {
            _upgradeService = upgradeService;
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllUpgrades()
        {
            var upgrades = await _upgradeService.GetAllUpgradesAsync();
            return Ok(upgrades);
        }
    }
}