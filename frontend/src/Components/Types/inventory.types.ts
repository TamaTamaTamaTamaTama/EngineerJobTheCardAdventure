import { CardPack } from "./cardpack.types";

export interface InventoryPack {
    packId: string;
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