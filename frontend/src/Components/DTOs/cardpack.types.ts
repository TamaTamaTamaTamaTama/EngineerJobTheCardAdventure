import { Card } from "./card.types";
import { InventoryPack } from "./inventory.types";

export interface CardPack {
    id: number;
    name: string;
    description?: string;
    price: number;
    isAvailable: boolean;
    imagePath?: string; 
    imagePathBack?: string;
    normalizedName: string;
    cardsInside: number;
    pityTimerThresholdCommon?: number;
    pityTimerThresholdRare?: number;
    pityTimerThresholdEpic?: number;
    pityTimerThresholdLegendary?: number;
    pityTimerThresholdExalted?: number;
}

export interface CardPackWithPool {
    cardpack: CardPack;
    cardPool: Card[];
}

export interface PackRarityProbabilities {
    id?: number;
    cardPackId?: number;
    commonPercentage: number;
    rarePercentage: number;
    epicPercentage: number;
    legendaryPercentage: number;
    exaltedPercentage: number;
}

export interface CardPackDetails {
    pack?: CardPack;
    probabilities?: PackRarityProbabilities;
    pityCounters?: Record<string, number>;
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
    cardsOpened: Card[];
    remainingPacks: number;
    updatedPityTimers: Record<string, number>;
}