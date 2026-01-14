import { AllUpgrades } from "../Components/Types/upgrade.types";
import { getCookie } from "./cookieService";
import {IUpgradeService} from "../Interfaces/IUpgradeService";

export interface PurchaseUpgradeResponse {
    success: boolean;
    message?: string;
    newCoinBalance?: number;
    newGoldPerClick?: number;
    newProgressPerClick?: number;
}

class UpgradeService implements IUpgradeService {
    private baseUrl = `/api/upgrades`;

      async getAllUpgrades(): Promise<AllUpgrades> {
            const response = await fetch(`${this.baseUrl}/all`, {
                method: "GET",
                credentials: "include",
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to fetch upgrades");
            }

            const contentType = response.headers.get('content-type') ?? '';
            if (!contentType.includes('application/json')) {
                const text = await response.text().catch(() => '');
                throw new Error('Expected JSON response but got: ' + (text || contentType));
            }

            return await response.json();
        }

    async purchaseUpgrade(upgradeId: number): Promise<PurchaseUpgradeResponse> {
        const url = `${this.baseUrl}/purchase`;
        const xsrf = getCookie('XSRF-TOKEN');
        const res = await fetch(url, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}) },
            body: JSON.stringify({ upgradeId })
        });

        let payload: any;
        const contentType = res.headers.get('content-type') ?? '';
        if (!contentType.includes('application/json')) {
            const text = await res.text().catch(() => '');
            throw new Error('Expected JSON response but got: ' + (text || contentType));
        }

        try {
            payload = await res.json();
        } catch (e) {
            const text = await res.text().catch(() => '');
            throw new Error(text || res.statusText || 'Purchase failed');
        }

        if (res.status === 401) throw new Error('Unauthorized');

        if (!res.ok) {
            const message = payload?.message || payload?.Message || payload?.error || JSON.stringify(payload);
            throw new Error(message || 'Purchase failed');
        }

        return {
            success: !!payload?.success,
            message: payload?.message || payload?.Message,
            newCoinBalance: payload?.newCoinBalance ?? payload?.NewCoinBalance,
            newGoldPerClick: payload?.newGoldPerClick ?? payload?.NewGoldPerClick,
            newProgressPerClick: payload?.newProgressPerClick ?? payload?.NewProgressPerClick,
        };
    }

    async createUpgrade(payload: { name: string; description?: string; update: "Gold" | "Progress"; impact: number; cost: number; }) {
        const url = `${this.baseUrl}`;
        const xsrf = getCookie('XSRF-TOKEN');
        const res = await fetch(url, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}) },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const text = await res.text().catch(() => '');
            throw new Error(text || 'Create upgrade failed');
        }

        return await res.json();
    }

    async updateUpgrade(id: number, payload: { name: string; description?: string; update: "Gold" | "Progress"; impact: number; cost: number; }) {
        const url = `${this.baseUrl}/${id}`;
        const xsrf = getCookie('XSRF-TOKEN');
        const res = await fetch(url, {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}) },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const text = await res.text().catch(() => '');
            throw new Error(text || 'Update upgrade failed');
        }

        return await res.json();
    }

    async deleteUpgrade(id: number) {
        const url = `${this.baseUrl}/${id}`;
        const xsrf = getCookie('XSRF-TOKEN');
        const res = await fetch(url, {
            method: 'DELETE',
            credentials: 'include',
            headers: { ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}) }
        });

        if (res.status === 204) return true;
        const text = await res.text().catch(() => '');
        throw new Error(text || 'Delete failed');
    }

        
    }

export const upgradeServiceInstance = new UpgradeService();