import { AllUpgrades } from "../Components/Types/upgrade.types";

class UpgradeService {
    private baseUrl = `/api/upgrades`;

      async getAllUpgrades(): Promise<AllUpgrades> {
            const response = await fetch(`${this.baseUrl}/all`, {
                method: "GET",
                credentials: "include",
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to fetch upgrades");
            }
            return await response.json();
        }

        
    }

export const inventoryServiceInstance = new UpgradeService();