import { SyncRequest, SyncResponse } from '../Components/Types/coin.types';

export class CoinService {
    private baseUrl = '/api/coins';

    async syncCoins(request: SyncRequest): Promise<SyncResponse> {
        const response = await fetch(`${this.baseUrl}/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: response.statusText }));
            throw new Error(`Sync failed: ${error.message || response.statusText}`);
        }

        return response.json();
    }

    async getCoins(): Promise<{ totalCoins: number; premiumCurrency: number }> {
        const response = await fetch(this.baseUrl, {
            method: 'GET',
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: response.statusText }));
            throw new Error(`Failed to fetch coins: ${error.message || response.statusText}`);
        }

        return response.json();
    }
}

export const coinServiceInstance = new CoinService();