import { SyncRequest, SyncResponse } from '../Components/Types/coin.types';
import { getCookie } from './csrf';

export class CoinService {
    private baseUrl = '/api/coins';

    async syncCoins(request: SyncRequest): Promise<SyncResponse> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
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

    async getProgress(): Promise<{ currentProgress: number }> {
        const response = await fetch(`${this.baseUrl}/GetProgress`, {
            method: 'GET',
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: response.statusText }));
            throw new Error(`Failed to fetch progress: ${error.message || response.statusText}`);
        }
        return response.json();
    }

    async setProgress(newValue: number): Promise<{ currentProgress: number }> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/SetProgress?newValue=${newValue}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: response.statusText }));
            throw new Error(`Failed to set progress: ${error.message || response.statusText}`);
        }
        return response.json();
    }
}

export const coinServiceInstance = new CoinService();