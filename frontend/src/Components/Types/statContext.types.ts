export type OverlayState = {
    pendingCoins: number;
    pendingProgress: number;
    pendingPremium: number;
    updatedAt?: number;
};

export type StatContextValue = {
    statState: import('./stat.types').StatState;
    statDisplay: import('./stat.types').StatState;
    overlay: OverlayState;
    secondsLeft: number;
    isLoading: boolean;
    reload: () => Promise<void>;
    incrementCoins: (amount?: number) => void;
    incrementProgress: (amount?: number) => void;
    resetLocalOverlay: () => void;
    discardPendingCoins: () => void;
    resetProgressToZero: () => void;
    isLockoutActive: boolean;
    lockoutSeconds: number;
    startLockout: (seconds: number) => void;
    flushLocalOverlay: (force?: boolean) => Promise<void>;
    isProgressLocked: boolean;
    resetToDefaults: () => void;
};
