export interface Upgrade {
    id: number;
    name: string;
    cost: number;
    description: string;
    impact: number;
    update: "Gold" | "Progress" | "Unlock";
}

export interface UpgradeEntry {
    upgrade: Upgrade;
    isOwned: boolean;
}

export interface AllUpgrades {
    upgrades: UpgradeEntry[];
}