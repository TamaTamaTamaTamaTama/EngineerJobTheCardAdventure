import { CardPackBuyResponse } from "../Components/DTOs/cardpack.types";
import { AddRandomPackResponse, InventoryResponse } from "../Components/DTOs/inventory.types";

export interface IInventoryService {
    fetchInventory(): Promise<InventoryResponse[]>;
    fetchInventoryCounts(): Promise<Record<number, number>>;
    buyPack(packId: number, quantity?: number): Promise<{ purchase: CardPackBuyResponse; coins?: { totalCoins: number; premiumCurrency: number } }>;
    addRandomPack(): Promise<AddRandomPackResponse>;
}


