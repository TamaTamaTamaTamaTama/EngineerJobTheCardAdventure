import { Card } from "../Components/Types/card.types";
import { CardPack, CardPackOpenResponse, CardPackWithPool, CardPackDetails } from "../Components/Types/cardpack.types";
import { getCookie } from "./cookieService";
import {ICardPackService} from "../Interfaces/ICardPackService";

export class CardPackService implements ICardPackService {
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

    async getAllPacks(): Promise<CardPack[]> {
        const response = await fetch(`${this.baseUrl}`, {
            method: "GET",
            credentials: "include",
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to fetch card packs");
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

    async createPack(payload: Partial<CardPack>): Promise<CardPack> {
        const xsrf = getCookie('XSRF-TOKEN');
        const resp = await fetch(`${this.baseUrl}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: JSON.stringify(payload)
        });
        if (!resp.ok) throw new Error('Failed to create pack');
        return await resp.json();
    }

    async updatePack(id: number, payload: Partial<CardPack>): Promise<CardPack> {
        const xsrf = getCookie('XSRF-TOKEN');
        const resp = await fetch(`${this.baseUrl}/${id}`, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: JSON.stringify(payload)
        });
        if (!resp.ok) throw new Error('Failed to update pack');
        return await resp.json();
    }

    async deletePack(id: number): Promise<void> {
        const xsrf = getCookie('XSRF-TOKEN');
        const resp = await fetch(`${this.baseUrl}/${id}`, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!resp.ok) throw new Error('Failed to delete pack');
    }

    async addCardToPack(packId: number, cardId: number): Promise<void> {
        const xsrf = getCookie('XSRF-TOKEN');
        const resp = await fetch(`${this.baseUrl}/${packId}/cards/${cardId}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!resp.ok) throw new Error('Failed to add card to pack');
    }

    async removeCardFromPack(packId: number, cardId: number): Promise<void> {
        const xsrf = getCookie('XSRF-TOKEN');
        const resp = await fetch(`${this.baseUrl}/${packId}/cards/${cardId}`, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!resp.ok) throw new Error('Failed to remove card from pack');
    }

    async upsertProbabilities(packId: number, probs: any): Promise<any> {
        const xsrf = getCookie('XSRF-TOKEN');
        const resp = await fetch(`${this.baseUrl}/${packId}/probabilities`, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: JSON.stringify(probs)
        });
        if (!resp.ok) throw new Error('Failed to upsert probabilities');
        return await resp.json();
    }

    async uploadPackCoverImage(packId: number, file: File, cropRect?: { sx: number; sy: number; sw: number; sh: number }): Promise<{ imagePath: string }> {
        const xsrf = getCookie('XSRF-TOKEN');
        const fd = new FormData();
        fd.append('file', file);
        if (cropRect) {
            fd.append('sx', String(cropRect.sx));
            fd.append('sy', String(cropRect.sy));
            fd.append('sw', String(cropRect.sw));
            fd.append('sh', String(cropRect.sh));
        }
        const response = await fetch(`${this.baseUrl}/${packId}/image`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: fd
        });
        const text = await response.text();
        if (!response.ok) {
            try {
                const parsed = JSON.parse(text);
                const msg = parsed?.message ?? parsed?.error ?? text;
                throw new Error(`(${response.status} ${response.statusText}) ${msg || 'Failed to upload pack cover image'}`);
            } catch {
                throw new Error(`(${response.status} ${response.statusText}) ${text || 'Failed to upload pack cover image'}`);
            }
        }

        try {
            return JSON.parse(text);
        } catch {
            return await response.json();
        }
    }

}

export const cardPackServiceInstance = new CardPackService();
