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
        const data = await response.json();

        const obtained = data.obtainedCards ?? data.ObtainedCards ?? [];
       
        const cardsOpened: number[] = (obtained || []).map((c: any) => {
            if (c == null) return c;
            if (typeof c === 'number') return c;
            return c.id ?? c.cardId ?? c.CardId ?? 0;
        });

        const normalized: CardPackOpenResponse = {
            packId: data.packId ?? data.PackId ?? packId,
            cardsOpened,
            remainingPacks: data.remainingPacks ?? data.RemainingPacks ?? 0,
            updatedPityTimers: data.updatedPityTimers ?? data.UpdatedPityTimers ?? {}
        };

        return normalized;
    }


}

export const cardPackServiceInstance = new CardPackService();
