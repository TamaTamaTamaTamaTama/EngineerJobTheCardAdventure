import { CoinState, SyncRequest, SyncResponse } from '../Components/Types/coin.types';

const SYNC_INTERVAL = 30000; 

export class CoinManager {
  private state: CoinState = {
    totalCoins: 0,
    pendingCoins: 0,
    displayCoins: 0,
    lastSyncTime: Date.now(),
    isSyncing: false,
    nextSyncTime: Date.now() + SYNC_INTERVAL,
  };

  private syncTimer: number | null = null;

  constructor(
  initialCoins: number,
  private onStateChange: (state: CoinState) => void,
  private syncFunction: (request: SyncRequest) => Promise<SyncResponse>
) {
  this.state.totalCoins = initialCoins;
  this.state.displayCoins = initialCoins;
  this.state.nextSyncTime = Date.now() + SYNC_INTERVAL;
  this.initialize();
  this.notifyStateChange(); 
}

  private initialize() {
    this.syncTimer = window.setInterval(() => {
      this.sync();
    }, SYNC_INTERVAL);

    window.addEventListener('beforeunload', () => {
      if (this.state.pendingCoins > 0) {
        const blob = new Blob([JSON.stringify({
          amount: this.state.pendingCoins,
          earnedSince: this.state.lastSyncTime,
        })], { type: 'application/json' });
        
        navigator.sendBeacon('/api/coins/add', blob);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.sync();
      }
    });
  }

  public earnCoins(amount: number = 1) {
    try {
      console.debug(`[CoinManager] earnCoins called`, { amount, time: Date.now() });
   
      const now = Date.now();
      if ((this as any).__lastEarnTime && now - (this as any).__lastEarnTime < 50) {
        try {
          console.trace('[CoinManager] earnCoins burst detected');
        } catch {}
      }
      (this as any).__lastEarnTime = now;
    } catch {}

    this.state.pendingCoins += amount;
    this.state.displayCoins += amount;
    this.notifyStateChange();

    if (this.state.pendingCoins >= 100) {
      this.sync();
    }
  }

    public getTimeUntilNextSync(): number {
    return Math.max(0, this.state.nextSyncTime - Date.now());
  }

  public getState(): CoinState {
    return { ...this.state };
  }

  public async forceSync(): Promise<void> {
    return this.sync();
}


  public applyServerTotals(newTotal: number) {
    this.state.totalCoins = newTotal;
    this.state.displayCoins = this.state.totalCoins + this.state.pendingCoins;
    this.state.lastSyncTime = Date.now();
    this.notifyStateChange();
  }

  public destroy() {
    if (this.syncTimer !== null) {
      window.clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    this.sync();
  }

  private async sync() {
    if (this.state.pendingCoins === 0 || this.state.isSyncing) {
      return;
    }

    this.state.isSyncing = true;
    this.notifyStateChange();

    const amountToSync = this.state.pendingCoins;

    try {
      const response = await this.syncFunction({
        amount: amountToSync,
        earnedSince: this.state.lastSyncTime,
      });

      if (response.success) {
        this.state.totalCoins = response.newTotal;
        this.state.pendingCoins -= amountToSync;
        this.state.displayCoins = this.state.totalCoins + this.state.pendingCoins;
        this.state.lastSyncTime = response.serverTime;
        this.state.nextSyncTime = Date.now() + SYNC_INTERVAL;
      }
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      this.state.isSyncing = false;
      this.notifyStateChange();
    }
  }

  private notifyStateChange() {
    this.onStateChange(this.getState());
  }
}