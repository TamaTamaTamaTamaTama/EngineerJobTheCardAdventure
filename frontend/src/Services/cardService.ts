import { Card, Rarity, Tribe } from "../Components/Types/card.types";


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
    async fetchCardsOwned(userId: string): Promise<Card[]> {
        const response = await fetch(`${this.baseUrl}/owned/${userId}`, {
            method: 'GET',
            credentials: 'include',
        });
        if (!response.ok) {
            throw new Error('Failed to fetch owned cards');
        }
        const cards: Card[] = await response.json();
        return cards;
        }
}

export const cardServiceInstance = new CardService();