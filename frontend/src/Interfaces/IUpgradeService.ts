import { AllUpgrades } from "../Components/Types/upgrade.types";

export interface PurchaseUpgradeResponse {
    success: boolean;
    message?: string;
    newCoinBalance?: number;
    newGoldPerClick?: number;
    newProgressPerClick?: number;
}

export interface IUpgradeService {
    getAllUpgrades(): Promise<AllUpgrades>;
    purchaseUpgrade(upgradeId: number): Promise<PurchaseUpgradeResponse>;
    createUpgrade(payload: { name: string; description?: string; update: "Gold" | "Progress"; impact: number; cost: number; }): Promise<any>;
    updateUpgrade(id: number, payload: { name: string; description?: string; update: "Gold" | "Progress"; impact: number; cost: number; }): Promise<any>;
    deleteUpgrade(id: number): Promise<any>;
}


