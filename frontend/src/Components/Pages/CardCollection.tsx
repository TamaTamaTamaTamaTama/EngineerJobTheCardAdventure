import { useState, useEffect, useCallback } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { keywordServiceInstance } from '../../Services/keywordService';
import { useAuth } from '../Context/AuthContext';
import { useStats } from '../Context/StatContext';
import { Card, OwnedCard, PagedResult } from '../Types/card.types';
import { CardVisual } from '../Interactable_Components/Card';
import { My_button } from '../Interactable_Components/Button';
import { Overlay } from '../Interactable_Components/CardOverlay';
import MessageModal from '../Interactable_Components/MessageModal';
import { Keyword } from '../Types/keyword.types';
export default function CardCollection() {

    const [cards, setCards] = useState<Card[]>([])
    const { user } = useAuth();
    const [isOwnedView, setIsOwnedView] = useState(true);
    const [isOverlayVisible, setIsOverlayVisible] = useState(false);
    const [selectedCard, setSelectedCard] = useState<Card | null>(null);
    const [selectedQuantity, setSelectedQuantity] = useState<number | null>(null);
    const [ownedCards, setOwnedCards] = useState<OwnedCard[]>([]);
    const { statDisplay } = useStats();
    const dust = statDisplay.premiumCurrency ?? 0;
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
    const [keywords, setKeywords] = useState<Keyword[]>([]);
    const [selectedKeywordId, setSelectedKeywordId] = useState<string>('');
    const [rarityId, setRarityId] = useState<string>('');
    const [tribes, setTribes] = useState<{ id: number; name: string }[]>([]);
    const [rarities, setRarities] = useState<{ id: number; name: string }[]>([]);
    const [sortBy, setSortBy] = useState<string>('rarity');
    const [order, setOrder] = useState<string>('desc');
    const [modalInfo, setModalInfo] = useState<{ title: string; message: string; type: 'success' | 'error' } | null>(null);

    const clampedSetter = (setter: (v: string) => void, minVal: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value;
        if (v === '') { setter(''); return; }
        const n = parseInt(v, 10);
        if (isNaN(n)) return;
        setter(String(Math.max(minVal, n)));
    };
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
                try {
                    const kws = await keywordServiceInstance.fetchKeywords();
                    setKeywords(kws);
                } catch (e) {
                    console.error('Failed to load keywords', e);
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
                keywordId: selectedKeywordId !== '' ? Number(selectedKeywordId) : undefined,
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
    }, [searchName, minAttack, maxAttack, minHealth, maxHealth, minMana, maxMana, tribeId, cardPackId, rarityId, sortBy, order, selectedKeywordId]);

    useEffect(() => {
        if (!isOwnedView) {
            fetchPaged(1);
        } else {
            paginateOwned(1);
        }
    }, [isOwnedView, fetchPaged]);


    function paginateOwned(pageToFetch: number) {
        const selectedKeyword = selectedKeywordId ? (keywords.find(k => String(k.id) === selectedKeywordId)?.name ?? '') : '';
        const ownedFiltered = selectedKeyword ? ownedCards.filter(oc => (oc.card.description ?? '').toLowerCase().includes(selectedKeyword.toLowerCase())) : ownedCards;
        const total = ownedFiltered.length;
        const pages = total === 0 ? 1 : Math.ceil(total / PAGE_SIZE);
        const current = Math.max(1, Math.min(pageToFetch, pages));
        const start = (current - 1) * PAGE_SIZE;
        const items = ownedFiltered.slice(start, start + PAGE_SIZE).map(oc => oc.card);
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
                        quantity={ownedCards.find(oc => oc.card.id === card.id)?.quantity ?? 0}
                        keywords={keywords}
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
                setModalInfo({ title: 'Login Required', message: 'You must be logged in to view owned cards.', type: 'error' });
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
        <div className="panel-stack">
            <div>
                <h1 className="page-title">Dust: {dust}</h1>
                <div className="inline-controls mb-4">
                    <My_button label={isOwnedView ? "Show All" : "Show Owned Only"} handleClick={ToggleOwned} />
                </div>

                {!isOwnedView && (
                    <div className="panel">
                        <div className="flex flex-wrap gap-4 mb-2">
                            <div className="flex flex-col">
                                <label className="text-sm text-mutedForeground mb-1">Name</label>
                                <input className="input" placeholder="Search name" value={searchName} onChange={e => setSearchName(e.target.value)} />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-sm text-mutedForeground mb-1">Attack</label>
                                <div className="flex gap-1">
                                    <input type="number" min="0" className="input-small" placeholder="min" value={minAttack} onChange={clampedSetter(setMinAttack, 0)} />
                                    <input type="number" min="0" className="input-small" placeholder="max" value={maxAttack} onChange={clampedSetter(setMaxAttack, 0)} />
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <label className="text-sm text-mutedForeground mb-1">Health</label>
                                <div className="flex gap-1">
                                    <input type="number" min="1" className="input-small" placeholder="min" value={minHealth} onChange={clampedSetter(setMinHealth, 1)} />
                                    <input type="number" min="1" className="input-small" placeholder="max" value={maxHealth} onChange={clampedSetter(setMaxHealth, 1)} />
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <label className="text-sm text-mutedForeground mb-1">Mana</label>
                                <div className="flex gap-1">
                                    <input type="number" min="0" className="input-small" placeholder="min" value={minMana} onChange={clampedSetter(setMinMana, 0)} />
                                    <input type="number" min="0" className="input-small" placeholder="max" value={maxMana} onChange={clampedSetter(setMaxMana, 0)} />
                                </div>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="text-sm text-mutedForeground mb-1 block">Filters</label>
                            <div className="inline-controls">
                                <select className="w-32 input-small" value={tribeId} onChange={e => setTribeId(e.target.value)}>
                                    <option value="">Any Tribe</option>
                                    {tribes.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                                </select>
                                <select className="w-32 input-small" value={rarityId} onChange={e => setRarityId(e.target.value)}>
                                    <option value="">Any Rarity</option>
                                    {rarities.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                                </select>
                                <select className="w-48 input-small" value={cardPackId} onChange={e => setCardPackId(e.target.value)}>
                                    <option value="">Any Pack</option>
                                    {cardPacks.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                                </select>
                                <select className="w-48 input-small" value={selectedKeywordId} onChange={e => setSelectedKeywordId(e.target.value)}>
                                    <option value="">Any Keyword</option>
                                    {keywords.map(k => <option key={k.id} value={String(k.id)}>{k.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-end gap-4 mb-2">
                            <div className="flex flex-col">
                                <label className="text-sm text-mutedForeground mb-1">Sort by</label>
                                <select className="input-small" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                                    <option value="rarity">Rarity</option>
                                    <option value="name">Name</option>
                                    <option value="attack">Attack</option>
                                    <option value="health">Health</option>
                                    <option value="mana">Mana</option>
                                    <option value="tribe">Tribe</option>
                                </select>
                            </div>
                            <div className="flex flex-col">
                                <label className="text-sm text-mutedForeground mb-1">Order</label>
                                <select className="input-small" value={order} onChange={e => setOrder(e.target.value)}>
                                    <option value="desc">Desc</option>
                                    <option value="asc">Asc</option>
                                </select>
                            </div>
                            <My_button label="Apply" handleClick={applyFilters} />
                        </div>
                    </div>
                )}

                <div className="mb-4 inline-controls">
                    <button className="small-btn" onClick={() => gotoPage(page - 1)} disabled={page <= 1}>Prev</button>
                    <div className="px-3 py-1">Page {page} / {totalPages}</div>
                    <button className="small-btn" onClick={() => gotoPage(page + 1)} disabled={page >= totalPages}>Next</button>
                </div>

                <CardList cards={cards} />

                {isOverlayVisible && selectedCard && (
                    <Overlay onClose={handleOverlayClose} card={selectedCard} quantity={selectedQuantity ?? undefined} onActionComplete={refreshData} />
                )}

                <div className="mb-4 inline-controls">
                    <button className="small-btn" onClick={() => gotoPage(page - 1)} disabled={page <= 1}>Prev</button>
                    <div className="px-3 py-1">Page {page} / {totalPages}</div>
                    <button className="small-btn" onClick={() => gotoPage(page + 1)} disabled={page >= totalPages}>Next</button>
                </div>


            </div>

            {modalInfo && (
                <MessageModal
                    title={modalInfo.title}
                    message={modalInfo.message}
                    type={modalInfo.type}
                    onClose={() => setModalInfo(null)}
                />
            )}
        </div>
    )
}