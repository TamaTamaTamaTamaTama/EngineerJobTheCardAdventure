import { Card, OwnedCard, Rarity, Tribe, PagedResult } from "../Components/Types/card.types";
import { getCookie } from "./csrf";


export class CardService {
     private baseUrl = '/api/card';

     async fetchAllCards(): Promise<Card[]> {
            const response = await fetch(`${this.baseUrl}/all`, {
                method: 'GET',
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error('Failed to fetch cards');
            }

            const cards: Card[] = await response.json();
            return cards;
        }
    async fetchCardsOwned(userId: string): Promise<OwnedCard[]> {
        const response = await fetch(`${this.baseUrl}/owned/${userId}`, {
            method: 'GET',
            credentials: 'include',
        });
        if (!response.ok) {
            throw new Error('Failed to fetch owned cards');
        }
        const cards: OwnedCard[] = await response.json();
        return cards;
        }
    
    async fetchAllRarities(): Promise<Rarity[]> {
        const response = await fetch(`${this.baseUrl}/rarities`, {
            method: 'GET',
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error('Failed to fetch rarities');
        }

        const rarities: Rarity[] = await response.json();
        return rarities;
    }

    async createCard(payload: any): Promise<Card> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to create card');
        return await response.json();
    }

    async updateCard(id: number, payload: any): Promise<Card> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/${id}`, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to update card');
        return await response.json();
    }

    async deleteCard(id: number): Promise<void> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/${id}`, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!response.ok) throw new Error('Failed to delete card');
    }

    async fetchCards(query: {
        tribeId?: number | null;
        rarityId?: number | null;
        cardPackId?: number | null;
        minAttack?: number | null;
        maxAttack?: number | null;
        minHealth?: number | null;
        maxHealth?: number | null;
        minMana?: number | null;
        maxMana?: number | null;
        name?: string | null;
        sort?: string | null;
        order?: string | null;
        page?: number;
        pageSize?: number;
    }): Promise<PagedResult<Card>> {
        const params = new URLSearchParams();
        if (query.tribeId != null) params.append('tribeId', String(query.tribeId));
        if (query.rarityId != null) params.append('rarityId', String(query.rarityId));
        if (query.cardPackId != null) params.append('cardPackId', String(query.cardPackId));
        if (query.minAttack != null) params.append('minAttack', String(query.minAttack));
        if (query.maxAttack != null) params.append('maxAttack', String(query.maxAttack));
        if (query.minHealth != null) params.append('minHealth', String(query.minHealth));
        if (query.maxHealth != null) params.append('maxHealth', String(query.maxHealth));
        if (query.minMana != null) params.append('minMana', String(query.minMana));
        if (query.maxMana != null) params.append('maxMana', String(query.maxMana));
        if (query.name) params.append('name', String(query.name));
        if (query.sort) params.append('sort', query.sort);
        if (query.order) params.append('order', query.order);
        if (query.page != null) params.append('page', String(query.page));
        if (query.pageSize != null) params.append('pageSize', String(query.pageSize));

        const url = `${this.baseUrl}?${params.toString()}`;
        const response = await fetch(url, { method: 'GET', credentials: 'include' });
        if (!response.ok) throw new Error('Failed to fetch cards');
        const data: PagedResult<Card> = await response.json();
        return data;
    }

    async fetchTribes(): Promise<Tribe[]> {
        const response = await fetch(`${this.baseUrl}/tribes`, { method: 'GET', credentials: 'include' });
        if (!response.ok) throw new Error('Failed to fetch tribes');
        const data: Tribe[] = await response.json();
        return data;
    }

    async craftCard(cardId: number, quantity: number): Promise<any> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/craft/${cardId}/${quantity}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!response.ok) throw new Error('Craft failed');
        return response.json();
    }

    async uploadCardImage(id: number, file: File): Promise<{ imagePath: string }> {
        const xsrf = getCookie('XSRF-TOKEN');
        const fd = new FormData();
        fd.append('file', file);
        const response = await fetch(`${this.baseUrl}/${id}/image`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            },
            body: fd
        });
        if (!response.ok) throw new Error('Failed to upload image');
        return await response.json();
    }

    async disenchantCardDust(cardId: number, quantity: number): Promise<any> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/disenchant/dust/${cardId}/${quantity}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!response.ok) throw new Error('Disenchant dust failed');
        return response.json();
    }

    async disenchantCardGold(cardId: number, quantity: number): Promise<any> {
        const xsrf = getCookie('XSRF-TOKEN');
        const response = await fetch(`${this.baseUrl}/disenchant/gold/${cardId}/${quantity}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
        if (!response.ok) throw new Error('Disenchant gold failed');
        return response.json();
    }

}

export const cardServiceInstance = new CardService();