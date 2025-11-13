import { CardPack, CardPackOpenResponse } from "../Components/Types/cardpack.types";

export class CardPackService {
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

    async OpenPack(packId: number): Promise<CardPackOpenResponse> {
        const response = await fetch(`${this.baseUrl}/open/${packId}`, {
            method: "POST",
            credentials: "include",
        });
        
        if(!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to open card pack");
        }
        return await response.json();
    }


}

export const cardPackServiceInstance = new CardPackService();
