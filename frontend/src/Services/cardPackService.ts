import { Card } from "../Components/Types/card.types";
import { CardPack, CardPackOpenResponse, CardPackWithPool, CardPackDetails } from "../Components/Types/cardpack.types";
import { getCookie } from "./csrf";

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

    async getPackWithPool(packId: number): Promise<CardPackWithPool> {
        const response = await fetch(`${this.baseUrl}/with-pool/${packId}`, {
            method: "GET",
            credentials: "include",
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to fetch card pack with pool");
        }

        return await response.json() as CardPackWithPool;
    }

    async OpenPack(packId: number): Promise<CardPackOpenResponse> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/open/${packId}`, {
            method: "POST",
            credentials: "include",
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        
        if(!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to open card pack");
        }
        const data = await response.json();

        const obtained: Card[] = data.obtainedCards ?? data.ObtainedCards ?? [];
       
        const normalized: CardPackOpenResponse = {
            packId: data.packId ?? data.PackId ?? packId,
            cardsOpened: obtained,
            remainingPacks: data.remainingPacks ?? data.RemainingPacks ?? 0,
            updatedPityTimers: data.updatedPityTimers ?? data.UpdatedPityTimers ?? {}
        };

        return normalized;
    }

    async getCardPool(packId: number): Promise<Card[]> {
        const response = await fetch(`${this.baseUrl}/CardPool/${packId}`, {
            method: 'GET',
            credentials: 'include',
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to fetch card pool');
        }

        const dto = await response.json();
        return dto.cards ?? dto.Cards ?? [];
    }

    async getPackDetails(packId: number): Promise<CardPackDetails> {
        const response = await fetch(`${this.baseUrl}/details/${packId}`, {
            method: 'GET',
            credentials: 'include',
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to fetch pack details');
        }

        return await response.json();
    }


}

export const cardPackServiceInstance = new CardPackService();
