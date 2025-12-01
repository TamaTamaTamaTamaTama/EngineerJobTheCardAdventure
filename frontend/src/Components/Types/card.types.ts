export interface Card {
  id: number;
  name: string;
  description: string;
  flavorText?: string;
  attack: number;
  health: number;
  manaCost: number;
  rarityId: number;
  rarity: Rarity;
  tribeId?: number;
  tribe?: Tribe;
  cardPackId: number;
  cardPack: any | null;
  imagePath: string;
}

export interface Rarity {
  id: number;
  name: string;
  craftingCost: number;
  disenchantGold: number;
  disenchantDust: number;
}

export interface Tribe {
  id: number;
  name: string;
}

  export interface OwnedCard{
    card: Card;
    quantity: number;
  }

  export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }