import { useState, useEffect } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { Card } from '../Types/card.types';
import { CardVisual } from '../Interactable_Components/Card';
import { My_button } from '../Interactable_Components/Button';
export default function CardCollection() {

    const [cards, setCards] = useState<Card[]>([])
    useEffect(() => {
        const fetchCards = async () => {
            try {
                setCards(await cardServiceInstance.fetchAllCards())
                console.log('Fetched cards:', cards);
            } catch (error) {
                console.error('Error fetching cards:', error);
            }
        };

        fetchCards();
    }, []);

    function CardList({ cards }: { cards: Card[] }) {
        return (
            <div className="flex flex-wrap gap-4 justify-start">
                {cards.map(card => (
                    <CardVisual key={card.id} card={card} />
                ))}
            </div>
        );
    }

    function handleSort() {
        throw new Error('Function not implemented.');
    }

    function handleFilter() {
        throw new Error('Function not implemented.');
    }

    return (
        <div className="gap-4">
            <div>
                <h1 className="text-2xl font-bold mb-4">My Card Collection</h1>
                <div className="flex gap-4">
                    <My_button label="sort" handleClick={handleSort} />
                    <My_button label="filter" handleClick={handleFilter} />

                </div>
            </div>

            <CardList cards={cards} />
        </div>
    )
}