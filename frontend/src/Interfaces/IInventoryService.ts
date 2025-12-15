import { CardPackBuyResponse } from "../Components/Types/cardpack.types";
import { AddRandomPackResponse, InventoryResponse } from "../Components/Types/inventory.types";

export interface IInventoryService {
    fetchInventory(): Promise<InventoryResponse[]>;
    fetchInventoryCounts(): Promise<Record<number, number>>;
    buyPack(packId: number, quantity?: number): Promise<{ purchase: CardPackBuyResponse; coins?: { totalCoins: number; premiumCurrency: number } }>;
    addRandomPack(): Promise<AddRandomPackResponse>;
}


