import { Card, OwnedCard, Rarity, Tribe, PagedResult, CardQuery } from "../Components/Types/card.types";

export interface ICardService {
    fetchAllCards(): Promise<Card[]>;
    fetchCardsOwned(userId: string): Promise<OwnedCard[]>;
    fetchAllRarities(): Promise<Rarity[]>;
    createCard(payload: any): Promise<Card>;
    updateCard(id: number, payload: any): Promise<Card>;
    deleteCard(id: number): Promise<void>;
    fetchCards(query: CardQuery): Promise<PagedResult<Card>>;
    fetchTribes(): Promise<Tribe[]>;
    craftCard(cardId: number, quantity: number): Promise<any>;
    uploadCardImage(id: number, file: File): Promise<{ imagePath: string }>;
    disenchantCardDust(cardId: number, quantity: number): Promise<any>;
    disenchantCardGold(cardId: number, quantity: number): Promise<any>;
}


