import { getCookie } from './cookieService';
import {IStatService} from "../Interfaces/IStatService";

export class StatService implements IStatService {
    private baseUrl = '/api/stats';


    async getStats(): Promise<{ totalCoins: number; premiumCurrency?: number; goldPerClick?: number; progressPerClick?: number; currentProgress?: number; serverTime?: number }> {
        try {
            const res = await fetch(`${this.baseUrl}`, { method: 'GET', credentials: 'include' });
            if (!res.ok) return { totalCoins: 0, premiumCurrency: 0, goldPerClick: 1, progressPerClick: 1, currentProgress: 0, serverTime: Date.now() };
            return await res.json();
        } catch (e) {
            return { totalCoins: 0, premiumCurrency: 0, goldPerClick: 1, progressPerClick: 1, currentProgress: 0, serverTime: Date.now() };
        }
    }

    async getProgress(): Promise<{ currentProgress: number }> {
        try {
            const res = await fetch(`${this.baseUrl}/progress`, { method: 'GET', credentials: 'include' });
            if (!res.ok) return { currentProgress: 0 };
            return await res.json();
        } catch (e) {
            return { currentProgress: 0 };
        }
    }

  
    async setProgress(_newValue: number): Promise<{ currentProgress: number }> {
        throw new Error('Not implemented yet');
    }

    async commitOverlay(payload: { pendingCoins?: number; pendingProgress?: number; pendingPremium?: number }) {
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            const xsrf = getCookie('XSRF-TOKEN');
            if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;

            const res = await fetch(`${this.baseUrl}/commit`, {
                method: 'POST',
                credentials: 'include',
                headers,
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error(`Commit failed: ${res.status}`);
            return await res.json();
        } catch (e) {
            throw e;
        }
    }

    async grantAdminCurrency() {
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            const xsrf = getCookie('XSRF-TOKEN');
            if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;

            const res = await fetch(`${this.baseUrl}/admin/grant-self`, {
                method: 'POST',
                credentials: 'include',
                headers,
            });

            if (!res.ok) throw new Error(`Grant failed: ${res.status}`);
            return await res.json();
        } catch (e) {
            throw e;
        }
    }
}

export const statServiceInstance = new StatService();
