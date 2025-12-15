export interface IStatService {
    getStats(): Promise<{ totalCoins: number; premiumCurrency?: number; goldPerClick?: number; progressPerClick?: number; currentProgress?: number; serverTime?: number }>;
    getProgress(): Promise<{ currentProgress: number }>;
    setProgress(newValue: number): Promise<{ currentProgress: number }>;
    commitOverlay(payload: { pendingCoins?: number; pendingProgress?: number; pendingPremium?: number }): Promise<any>;
    grantAdminCurrency(): Promise<any>;
}


