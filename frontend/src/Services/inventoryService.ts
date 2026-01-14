import { CardPackBuyResponse } from "../Components/Types/cardpack.types";
import { AddRandomPackResponse, InventoryResponse } from "../Components/Types/inventory.types";
import { getCookie } from "./cookieService";
import {IInventoryService} from "../Interfaces/IInventoryService";


export class InventoryService implements IInventoryService {
    private baseUrl = '/api/inventory'; 

    async fetchInventory(): Promise<InventoryResponse[]> {
        const url = `${this.baseUrl}/me`;
        try {
            const resp = await fetch(url, { credentials: 'include' });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data: InventoryResponse[] = await resp.json();
            return data || [];
        } catch (e) {
            console.error('Failed to fetch inventory', e);
            return [];
        }
    }

    async fetchInventoryCounts(): Promise<Record<number, number>> {
        try {
            const data = await this.fetchInventory();
            const map: Record<number, number> = {};
            for (const item of data) {
                const pid = item.cardPackId ?? item.cardPack?.id ?? null;
                const qty = item.quantity ?? 0;
                if (pid != null) map[Number(pid)] = Number(qty);
            }
            return map;
        } catch (e) {
            console.error('Failed to fetch inventory counts', e);
            return {};
        }
    }

    async buyPack(packId: number, quantity = 1): Promise<{ purchase: CardPackBuyResponse; coins?: { totalCoins: number; premiumCurrency: number } }> {
        const url = `${this.baseUrl}/purchase`;
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            const xsrf = getCookie('XSRF-TOKEN');
            if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;

            const body = JSON.stringify({ packId, quantity });
            const resp = await fetch(url, { method: 'POST', credentials: 'include', headers, body });
            if (!resp.ok) {
                const txt = await resp.text();
                throw new Error(`Purchase failed: ${resp.status} ${txt}`);
            }
            const data = await resp.json();
            const purchase: CardPackBuyResponse = {
                success: data.success ?? false,
                message: data.message,
                NewCoinBalance: data.newCoinBalance ?? data.NewCoinBalance
            };
            const coins = { totalCoins: data.newCoinBalance ?? data.NewCoinBalance ?? 0, premiumCurrency: data.premiumCurrency ?? data.PremiumCurrency ?? 0 };
            try {
                window.dispatchEvent(new CustomEvent('statUpdated', { detail: coins }));
            } catch (e) {
            }

            return { purchase, coins };
        } catch (e) {
            console.error('Failed to purchase pack', e);
            throw e;
        }
    }


    async addRandomPack(): Promise<AddRandomPackResponse> {
        const url = `${this.baseUrl}/random`;
        try {
            const headers: Record<string, string> = {};
            const xsrf = getCookie('XSRF-TOKEN');
            if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;

            const resp = await fetch(url, { method: 'POST', credentials: 'include', headers });
            if (!resp.ok) throw new Error(`Add random pack failed: ${resp.status}`);
            const data = await resp.json();
         
            try {
                const coinsPayload = { totalCoins: data.newCoinBalance ?? data.NewCoinBalance ?? 0, premiumCurrency: data.premiumCurrency ?? data.PremiumCurrency ?? 0 };
                window.dispatchEvent(new CustomEvent('statUpdated', { detail: coinsPayload }));
            } catch { }

            return { isSuccess: data.isSuccess ?? data.is_success ?? false, awardedPack: data.awardedPack ?? data.AwardedPack };
        } catch (e) {
            console.error('Failed to add random pack', e);
            return { isSuccess: false };
        }
    }
}
export const inventoryServiceInstance = new InventoryService();