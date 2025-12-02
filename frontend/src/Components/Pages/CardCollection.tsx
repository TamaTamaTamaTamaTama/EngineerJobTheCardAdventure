import { useState, useEffect, useCallback } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { coinServiceInstance } from '../../Services/coinService';
import { useCoins } from '../Context/CoinContext';
import { useAuth } from '../Context/AuthContext';
import { Card, OwnedCard, PagedResult } from '../Types/card.types';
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
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [totalCount, setTotalCount] = useState<number>(0);
    const PAGE_SIZE = 9;
    const [searchName, setSearchName] = useState<string>('');
    const [minAttack, setMinAttack] = useState<string>('');
    const [maxAttack, setMaxAttack] = useState<string>('');
    const [minHealth, setMinHealth] = useState<string>('');
    const [maxHealth, setMaxHealth] = useState<string>('');
    const [minMana, setMinMana] = useState<string>('');
    const [maxMana, setMaxMana] = useState<string>('');
    const [tribeId, setTribeId] = useState<string>('');
    const [cardPackId, setCardPackId] = useState<string>('');
    const [cardPacks, setCardPacks] = useState<{ id: number; name: string }[]>([]);
    const [rarityId, setRarityId] = useState<string>('');
    const [tribes, setTribes] = useState<{ id: number; name: string }[]>([]);
    const [rarities, setRarities] = useState<{ id: number; name: string }[]>([]);
    const [sortBy, setSortBy] = useState<string>('rarity');
    const [order, setOrder] = useState<string>('desc');
    const { forceSync } = useCoins();
    useEffect(() => {
        const fetchInitial = async () => {
            try {
                if (user) {
                    const fetched = await cardServiceInstance.fetchCardsOwned(user.id);
                    setOwnedCards(fetched);
                    if (isOwnedView) {
                        const total = fetched.length;
                        const pages = total === 0 ? 1 : Math.ceil(total / PAGE_SIZE);
                        const current = 1;
                        const start = 0;
                        const items = fetched.slice(start, start + PAGE_SIZE).map(oc => oc.card);
                        setCards(items);
                        setTotalCount(total);
                        setTotalPages(pages);
                        setPage(current);
                    }
                }
                const coins = await coinServiceInstance.getCoins();
                setDust(coins.premiumCurrency ?? 0);
                try {
                    const t = await cardServiceInstance.fetchTribes();
                    setTribes(t);
                } catch (e) {
                    console.error('Failed to load tribes', e);
                }
                try {
                    const r = await cardServiceInstance.fetchAllRarities();
                    setRarities(r);
                } catch (e) {
                    console.error('Failed to load rarities', e);
                }
                try {
                    const packs = await cardPackServiceInstance.getAvailablePacks();
                    setCardPacks(packs.map(p => ({ id: p.id, name: p.name })));
                } catch (e) {
                    console.error('Failed to load card packs', e);
                }
            } catch (error) {
                console.error('Error fetching initial data:', error);
            }
        };

        fetchInitial();
    }, [user]);

    const fetchPaged = useCallback(async (pageToFetch: number) => {
        try {
            const res: PagedResult<Card> = await cardServiceInstance.fetchCards({
                name: searchName || undefined,
                minAttack: minAttack !== '' ? Number(minAttack) : undefined,
                maxAttack: maxAttack !== '' ? Number(maxAttack) : undefined,
                minHealth: minHealth !== '' ? Number(minHealth) : undefined,
                maxHealth: maxHealth !== '' ? Number(maxHealth) : undefined,
                minMana: minMana !== '' ? Number(minMana) : undefined,
                maxMana: maxMana !== '' ? Number(maxMana) : undefined,
                tribeId: tribeId !== '' ? Number(tribeId) : undefined,
                rarityId: rarityId !== '' ? Number(rarityId) : undefined,
                cardPackId: cardPackId !== '' ? Number(cardPackId) : undefined,
                sort: sortBy,
                order: order,
                page: pageToFetch,
                pageSize: PAGE_SIZE
            });

            setCards(res.items);
            setTotalPages(res.totalPages);
            setTotalCount(res.totalCount);
            setPage(res.page);
        } catch (err) {
            console.error('Error fetching paged cards:', err);
        }
    }, [searchName, minAttack, maxAttack, minHealth, maxHealth, minMana, maxMana, tribeId, cardPackId, sortBy, order]);

    useEffect(() => {
        if (!isOwnedView) {
            fetchPaged(1);
        } else {
            paginateOwned(1);
        }
    }, [isOwnedView, fetchPaged]);


    function paginateOwned(pageToFetch: number) {
        const total = ownedCards.length;
        const pages = total === 0 ? 1 : Math.ceil(total / PAGE_SIZE);
        const current = Math.max(1, Math.min(pageToFetch, pages));
        const start = (current - 1) * PAGE_SIZE;
        const items = ownedCards.slice(start, start + PAGE_SIZE).map(oc => oc.card);
        setCards(items);
        setTotalCount(total);
        setTotalPages(pages);
        setPage(current);
    }

    function CardList({ cards }: { cards: Card[] }) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
            if (isOwnedView) {
                paginateOwned(page);
            } else {
                fetchPaged(page);
            }
            await forceSync();
            const coins = await coinServiceInstance.getCoins();
            setDust(coins.premiumCurrency ?? 0);
        } catch (err) {
            console.error('Error refreshing data:', err);
        }
    };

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
                .then(fetched => { setOwnedCards(fetched); paginateOwned(1); })
                .catch(err => {
                    console.error('Error fetching owned cards:', err);
                });
        } else {
            fetchPaged(1);
        }
    }

    function applyFilters() {
        setPage(1);
        fetchPaged(1);
    }

    function gotoPage(next: number) {
        if (next < 1 || next > totalPages) return;
        if (isOwnedView) {
            paginateOwned(next);
        } else {
            fetchPaged(next);
        }
    }

    return (
        <div className="gap-4 relative">
            <div>
                <h1 className="text-2xl font-bold mb-4">Dust: {dust}</h1>
                <div className="flex gap-4 mb-4">
                    <My_button label={isOwnedView ? "Show All" : "Show Owned Only"} handleClick={ToggleOwned} />
                </div>

                {!isOwnedView && (
                    <div className="mb-4 p-3 border rounded">
                        <div className="flex gap-2 mb-2">
                            <input className="border p-1" placeholder="Search name" value={searchName} onChange={e => setSearchName(e.target.value)} />
                            <input className="w-20 border p-1" placeholder="minAtk" value={minAttack} onChange={e => setMinAttack(e.target.value)} />
                            <input className="w-20 border p-1" placeholder="maxAtk" value={maxAttack} onChange={e => setMaxAttack(e.target.value)} />
                            <input className="w-20 border p-1" placeholder="minHp" value={minHealth} onChange={e => setMinHealth(e.target.value)} />
                            <input className="w-20 border p-1" placeholder="maxHp" value={maxHealth} onChange={e => setMaxHealth(e.target.value)} />
                            <input className="w-20 border p-1" placeholder="minMana" value={minMana} onChange={e => setMinMana(e.target.value)} />
                            <input className="w-20 border p-1" placeholder="maxMana" value={maxMana} onChange={e => setMaxMana(e.target.value)} />
                        </div>
                        <div className="flex gap-2 mb-2">
                            <select className="w-32 border p-1" value={tribeId} onChange={e => setTribeId(e.target.value)}>
                                <option value="">Any Tribe</option>
                                {tribes.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                            </select>
                            <select className="w-32 border p-1" value={rarityId} onChange={e => setRarityId(e.target.value)}>
                                <option value="">Any Rarity</option>
                                {rarities.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                            </select>
                            <select className="w-48 border p-1" value={cardPackId} onChange={e => setCardPackId(e.target.value)}>
                                <option value="">Any Pack</option>
                                {cardPacks.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                            </select>
                            <select className="border p-1" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                                <option value="rarity">Rarity</option>
                                <option value="name">Name</option>
                                <option value="attack">Attack</option>
                                <option value="health">Health</option>
                                <option value="mana">Mana</option>
                                <option value="tribe">Tribe</option>
                            </select>
                            <select className="border p-1" value={order} onChange={e => setOrder(e.target.value)}>
                                <option value="desc">Desc</option>
                                <option value="asc">Asc</option>
                            </select>
                            <My_button label="Apply" handleClick={applyFilters} />
                        </div>
                        <div className="text-sm text-gray-600">Total: {totalCount} — Page {page} / {totalPages}</div>
                    </div>
                )}

                <div className="mb-4 flex justify-center items-center gap-2">
                    <button className="px-3 py-1 border rounded" onClick={() => gotoPage(page - 1)} disabled={page <= 1}>Prev</button>
                    <div className="px-3 py-1">Page {page} / {totalPages}</div>
                    <button className="px-3 py-1 border rounded" onClick={() => gotoPage(page + 1)} disabled={page >= totalPages}>Next</button>
                </div>

                <CardList cards={cards} />

                {isOverlayVisible && selectedCard && (
                    <Overlay onClose={handleOverlayClose} card={selectedCard} quantity={selectedQuantity ?? undefined} onActionComplete={refreshData} />
                )}

                <div className="mb-4 flex justify-center items-center gap-2">
                    <button className="px-3 py-1 border rounded" onClick={() => gotoPage(page - 1)} disabled={page <= 1}>Prev</button>
                    <div className="px-3 py-1">Page {page} / {totalPages}</div>
                    <button className="px-3 py-1 border rounded" onClick={() => gotoPage(page + 1)} disabled={page >= totalPages}>Next</button>
                </div>


            </div>
        </div>
    )
}