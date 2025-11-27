export interface CoinState {
  totalCoins: number;     
  pendingCoins: number;   
  displayCoins: number;   
  lastSyncTime: number;   
  isSyncing: boolean;     
  nextSyncTime: number; 
}

export interface SyncRequest {
  amount: number;
  earnedSince: number;
}

export interface SyncResponse {
  success: boolean;
  newTotal: number;
  serverTime: number;
}

export interface CoinContextValue {
    coinState: CoinState;
    earnCoins: (amount?: number) => void;
    forceSync: () => Promise<void>;
    isLoading: boolean;
}
