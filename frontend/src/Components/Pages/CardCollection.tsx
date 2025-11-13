import { useState, useEffect } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { useAuth } from '../Context/AuthContext';
import { Card } from '../Types/card.types';
import { CardVisual } from '../Interactable_Components/Card';
import { My_button } from '../Interactable_Components/Button';
export default function CardCollection() {

    const [cards, setCards] = useState<Card[]>([])
    const { user } = useAuth();
    const [isOwnedView, setIsOwnedView] = useState(false);
    useEffect(() => {
        const fetchCards = async () => {
            try {
                setCards([]);
                const fetched = await cardServiceInstance.fetchAllCards();
                setCards(fetched);
                console.log('Fetched cards:', fetched);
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

    function ToggleOwned() {
        const nextOwnedView = !isOwnedView;
        setIsOwnedView(nextOwnedView);
        setCards([]);
        if (nextOwnedView) {
            if (!user) {
                alert('You must be logged in to view owned cards.');
                return;
            }
            cardServiceInstance.fetchCardsOwned(user.id)
                .then(fetched => setCards(fetched))
                .catch(err => {
                    console.error('Error fetching owned cards:', err);
                }
                );
        } else {
            cardServiceInstance.fetchAllCards()
                .then(fetched => setCards(fetched))
                .catch(err => {
                    console.error('Error fetching all cards:', err);
                }
                );
        }
    }

    return (
        <div className="gap-4">
            <div>
                <h1 className="text-2xl font-bold mb-4">My Card Collection</h1>
                <div className="flex gap-4">
                    <My_button label="sort" handleClick={handleSort} />
                    <My_button label="filter" handleClick={handleFilter} />
                    <My_button label={isOwnedView ? "Show All" : "Show Owned Only"} handleClick={ToggleOwned} />

                </div>
            </div>
            <CardList cards={cards} />
        </div>
    )
}