import { CardPack, CardPackBuyRequest, CardPackBuyResponse } from "../Components/Types/cardpack.types";
import { coinService } from "./coinService";

export class cardPackService {
    private baseUrl = `/api/CardPack`;

    async getAvailablePacks(): Promise<CardPack[]> {
        const response = await fetch(`${this.baseUrl}/available`, {
            method: "GET",
            credentials: "include",
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to fetch available card packs");
        }

        return await response.json();
    }

    async buyPack(packId: number, quantity = 1): Promise<{ purchase: CardPackBuyResponse; coins?: { totalCoins: number; premiumCurrency: number } }> {
        const url = `/api/Inventory/purchase`;
        const body: CardPackBuyRequest = { packId, quantity } as any;

        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
            newCoinBalance: payload?.newCoinBalance ?? payload?.NewCoinBalance,
            inventoryUpdated: payload?.inventory ? [payload.inventory] : payload?.inventoryUpdated || undefined,
        };

     
        let coins;
        try {
            if (purchase.newCoinBalance == null) {
                coins = await coinService.getCoins();
            } else {
          
                coins = await coinService.getCoins();
            }
        } catch (e) {
          
            coins = undefined;
        }

        return { purchase, coins };
    }
}

export const cardPackServiceInstance = new cardPackService();
