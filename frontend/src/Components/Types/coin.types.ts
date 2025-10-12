export interface CoinState {
  totalCoins: number;     
  pendingCoins: number;   
  displayCoins: number;   
  lastSyncTime: number;   
  isSyncing: boolean;      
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