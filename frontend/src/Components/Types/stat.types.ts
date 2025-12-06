export interface StatState {
  totalCoins: number;
  premiumCurrency: number;

  goldPerClick: number;
  progressPerClick: number;

  currentProgress: number;

  lastServerSync?: number;
}

export interface StatTotalsDTO {
  totalCoins: number;
  premiumCurrency: number;
  serverTime?: number;
}

export interface StatProgressDTO {
  currentProgress: number;
}
