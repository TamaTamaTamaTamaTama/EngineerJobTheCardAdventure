export interface Upgrade {
    id: number;
    name: string;
    cost: number;
    description: string;
    impact: number;
}

export interface AllUpgrades {
    upgrades: Upgrade[]
}