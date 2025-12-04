import { CardPackBuyRequest, CardPackBuyResponse } from "../Components/Types/cardpack.types";
import { AddRandomPackResponse, InventoryResponse } from "../Components/Types/inventory.types";
import { coinServiceInstance } from "./coinService";
import { getCookie } from "./csrf";


export class InventoryService {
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
        const body: CardPackBuyRequest = { packId, quantity } as any;

        const xsrf = getCookie('XSRF-TOKEN');
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}) },
            credentials: 'include',
            body: JSON.stringify(body),
        });

        let payload: any;
        try {
            payload = await res.json();
        } catch (e) {
       
            const text = await res.text().catch(() => '');
            throw new Error(text || res.statusText || 'Purchase failed');
        }

        if (res.status === 401) {
            throw new Error('Unauthorized');
        }

   
        if (!res.ok) {
            const message = payload?.message || payload?.Message || payload?.error || JSON.stringify(payload);
      
            if (payload && typeof payload === 'object' && 'success' in payload) {
     
            } else {
                throw new Error(message || 'Purchase failed');
            }
        }

        const purchase: CardPackBuyResponse = {
            success: !!payload?.success,
            message: payload?.message || payload?.Message,
            NewCoinBalance: payload?.newCoinBalance ?? payload?.NewCoinBalance,
            inventoryUpdated: payload?.inventory ? [payload.inventory] : payload?.inventoryUpdated || undefined,
        };

     
        let coins;
        try {
            if (purchase.NewCoinBalance == null) {
                coins = await coinServiceInstance.getCoins();
            } else {
          
                coins = await coinServiceInstance.getCoins();
            }
        } catch (e) {
          
            coins = undefined;
        }

        return { purchase, coins };
    }


    async addRandomPack(): Promise<AddRandomPackResponse> {
        const url = `${this.baseUrl}/random`;
        const xsrf = getCookie('XSRF-TOKEN');
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}) },
            credentials: 'include',
        });
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        const data: AddRandomPackResponse = await res.json();
        return data;
    }
}
export const inventoryServiceInstance = new InventoryService();