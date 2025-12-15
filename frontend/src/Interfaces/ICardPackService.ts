import { Card } from "../Components/Types/card.types";
import { CardPack, CardPackOpenResponse, CardPackWithPool, CardPackDetails } from "../Components/Types/cardpack.types";

export interface ICardPackService {
    getAvailablePacks(): Promise<CardPack[]>;
    getAllPacks(): Promise<CardPack[]>;
    getPackWithPool(packId: number): Promise<CardPackWithPool>;
    OpenPack(packId: number): Promise<CardPackOpenResponse>;
    getCardPool(packId: number): Promise<Card[]>;
    getPackDetails(packId: number): Promise<CardPackDetails>;
    createPack(payload: Partial<CardPack>): Promise<CardPack>;
    updatePack(id: number, payload: Partial<CardPack>): Promise<CardPack>;
    deletePack(id: number): Promise<void>;
    addCardToPack(packId: number, cardId: number): Promise<void>;
    removeCardFromPack(packId: number, cardId: number): Promise<void>;
    upsertProbabilities(packId: number, probs: any): Promise<any>;
}

