import { CardPack } from "./cardpack.types";

export interface InventoryPack {
    packId: number;
    name: string;
    count: number;
    coverImageUrl?: string;
}

export interface InventoryResponse {
    id: number;
    userId: string;
    cardPackId: number;
    cardPack?: CardPack | null;
    quantity: number;
}

export interface AddRandomPackResponse {
    isSuccess: boolean;
    awardedPack?: CardPack;
}