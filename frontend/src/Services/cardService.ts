import { Card, OwnedCard, Rarity, Tribe } from "../Components/Types/card.types";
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