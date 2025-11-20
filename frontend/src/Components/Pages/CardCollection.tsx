import { useState, useEffect } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { coinServiceInstance } from '../../Services/coinService';
import { useCoins } from '../Context/CoinContext';
import { useAuth } from '../Context/AuthContext';
import { Card, OwnedCard } from '../Types/card.types';
import { CardVisual } from '../Interactable_Components/Card';
import { My_button } from '../Interactable_Components/Button';
import { Overlay } from '../Interactable_Components/CardOverlay';
export default function CardCollection() {

    const [cards, setCards] = useState<Card[]>([])
    const { user } = useAuth();
    const [isOwnedView, setIsOwnedView] = useState(true);
    const [isOverlayVisible, setIsOverlayVisible] = useState(false);
    const [selectedCard, setSelectedCard] = useState<Card | null>(null);
    const [selectedQuantity, setSelectedQuantity] = useState<number | null>(null);
    const [ownedCards, setOwnedCards] = useState<OwnedCard[]>([]);
    const [dust, setDust] = useState<number>(0);
    const { forceSync } = useCoins();
    useEffect(() => {
        const fetchCards = async () => {
            try {
                if (!user) {
                    alert('You must be logged in to view owned cards.');
                    return;
                }
                setCards([]);
                const fetched = await cardServiceInstance.fetchCardsOwned(user.id);
                setOwnedCards(fetched);
                setCards(fetched.map(ownedCard => ownedCard.card));
                console.log('Fetched owned cards:', fetched);
            } catch (error) {
                console.error('Error fetching cards:', error);
            }
        };

        fetchCards();
        const fetchDust = async () => {
            try {
                if (!user) {
                    setDust(0);
                    return;
                }
                const coins = await coinServiceInstance.getCoins();
                setDust(coins.premiumCurrency ?? 0);
            } catch (error) {
                console.error('Error fetching dust:', error);
            }
        };

        fetchDust();
    }, []);

    function CardList({ cards }: { cards: Card[] }) {
        return (
            <div className="flex flex-wrap gap-4 justify-start">
                {cards.map(card => (
                    <CardVisual
                        key={card.id}
                        card={card}
                        handleClick={() => handleOverlayOpen(card)}
                        quantity={ownedCards.find(oc => oc.card.id === card.id)?.quantity}
                    />
                ))}
            </div>
        );
    }

    function handleOverlayOpen(card: Card) {
        const owned = ownedCards.find(oc => oc.card.id === card.id);
        setSelectedQuantity(owned ? owned.quantity : null);
        setSelectedCard(card);
        setIsOverlayVisible(true);
    }

    function handleOverlayClose() {
        setIsOverlayVisible(false);
        setSelectedCard(null);
        setSelectedQuantity(null);
    }

    const refreshData = async () => {
        try {
            if (!user) return;
            const fetched = await cardServiceInstance.fetchCardsOwned(user.id);
            setOwnedCards(fetched);
            setCards(fetched.map(ownedCard => ownedCard.card));
            await forceSync();
            const coins = await coinServiceInstance.getCoins();
            setDust(coins.premiumCurrency ?? 0);
        } catch (err) {
            console.error('Error refreshing data:', err);
        }
    };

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
                .then(fetched => { setOwnedCards(fetched); setCards(fetched.map(ownedCard => ownedCard.card)); })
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
        <div className="gap-4 relative">
            <div>
                <h1 className="text-2xl font-bold mb-4">My Card Collection</h1>
                <h1 className="text-2xl font-bold mb-4">Dust: {dust}</h1>
                <div className="flex gap-4">
                    <My_button label="Sort" handleClick={handleSort} />
                    <My_button label="Filter" handleClick={handleFilter} />
                    <My_button label={isOwnedView ? "Show All" : "Show Owned Only"} handleClick={ToggleOwned} />

                </div>
            </div>
            <CardList cards={cards} />

            {isOverlayVisible && selectedCard && (
                <Overlay onClose={handleOverlayClose} card={selectedCard} quantity={selectedQuantity ?? undefined} onActionComplete={refreshData} />
            )}
        </div>
    )
}