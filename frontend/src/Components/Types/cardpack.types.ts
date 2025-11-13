import { InventoryPack } from "./inventory.types";

export interface CardPack {
    id: number;
    name: string;
    description?: string;
    price: number;
    isAvailable: boolean;
    imagePath?: string; 
}

export interface CardPackBuyRequest {
    packId: number;
    quantity: number;
}

export interface CardPackBuyResponse {
    success: boolean;
    message?: string;
    newCoinBalance?: number;
    inventoryUpdated?: InventoryPack[];
}

export interface CardPackOpenResponse {
    packId: number;
    cardsOpened: number[];
    remainingPacks: number;
    updatedPityTimers: Record<string, number>;
}