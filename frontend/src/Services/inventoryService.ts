import { InventoryResponse } from "../Components/Types/inventory.types";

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
}
