import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CardPack, CardPackDetails } from '../Types/cardpack.types';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { cardServiceInstance } from '../../Services/cardService';
import { Card, OwnedCard } from '../Types/card.types';
import { useAuth } from '../Context/AuthContext';
import { CardVisual } from '../Interactable_Components/Card';
import { Overlay } from '../Interactable_Components/CardOverlay';

export default function IndividualPack() {
    const { Name } = useParams<{ Name?: string }>();
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pack, setPack] = useState<CardPack | null>(null);
    const [details, setDetails] = useState<CardPackDetails | null>(null);
    const [cards, setCards] = useState<Card[] | null>(null);
    const [poolLoading, setPoolLoading] = useState(false);
    const [isOverlayVisible, setIsOverlayVisible] = useState(false);
    const [selectedCard, setSelectedCard] = useState<Card | null>(null);
    const [selectedQuantity, setSelectedQuantity] = useState<number | null>(null);
    const [ownedCards, setOwnedCards] = useState<OwnedCard[]>([]);
    const { user } = useAuth();

    const handleOverlayOpen = (card: Card) => {
        const owned = ownedCards.find(oc => oc.card.id === card.id);
        setSelectedQuantity(owned ? owned.quantity : 0);
        setSelectedCard(card);
        setIsOverlayVisible(true);
    };

    const handleOverlayClose = () => {
        setIsOverlayVisible(false);
        setSelectedCard(null);
        setSelectedQuantity(null);
    };

    const refreshPackData = async () => {
        if (!pack) return;
        setPoolLoading(true);
        try {
            const pool = await cardPackServiceInstance.getCardPool(pack.id);
            setCards(pool);
            try {
                const d = await cardPackServiceInstance.getPackDetails(pack.id);
                setDetails(d);
            } catch {
                setDetails(null);
            }
        } catch (e) {
            setCards([]);
        } finally {
            setPoolLoading(false);
        }
    };

    useEffect(() => {
        let mounted = true;
        const fetchPack = async () => {
            if (!Name) {
                setNotFound(true);
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const encoded = encodeURIComponent(Name);
                const res = await fetch(`/api/CardPack/by-normalized/${encoded}`, { credentials: 'include' });
                if (res.status === 404) {
                    if (!mounted) return;
                    setNotFound(true);
                    return;
                }
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || 'Failed to fetch pack');
                }

                const data = await res.json();
                if (!mounted) return;
                const packData = data as CardPack;
                setPack(packData);
                if (mounted && user) {
                    try {
                        const fetchedOwned = await cardServiceInstance.fetchCardsOwned(user.id);
                        if (!mounted) return;
                        setOwnedCards(fetchedOwned);
                    } catch {
                        if (!mounted) return;
                        setOwnedCards([]);
                    }
                }
                setPoolLoading(true);
                try {
                    const pool = await cardPackServiceInstance.getCardPool(packData.id);
                    if (!mounted) return;
                    setCards(pool);
                    try {
                        const d = await cardPackServiceInstance.getPackDetails(packData.id);
                        if (!mounted) return;
                        setDetails(d);
                    } catch {
                        if (!mounted) return;
                        setDetails(null);
                    }
                } catch (e) {
                    if (!mounted) return;
                    setCards([]);
                } finally {
                    if (!mounted) return;
                    setPoolLoading(false);
                }
            } catch (err: any) {
                if (!mounted) return;
                setError(err?.message || 'Failed to load pack');
            } finally {
                if (!mounted) return;
                setLoading(false);
            }
        };

        fetchPack();

        return () => { mounted = false; };
    }, [Name, user]);

    if (loading) return <div className="section-info">Loading pack…</div>;
    if (notFound) return <div className="section-info">404 — Pack not found</div>;
    if (error) return <div className="section-info" style={{ color: 'var(--destructive)' }}>Error: {error}</div>;
    if (!pack) return <div className="section-info">No data</div>;

    return (
        <div className="section-info">
            <h1 className="page-title-xl">{pack.name}</h1>
            {pack.imagePath && <img src={pack.imagePath} alt={`${pack.name} cover`} className="pack-cover" />}
            <p className="muted">Price: {pack.price}</p>
            <p className="muted-desc">{pack.description}</p>

            <section>
                <h2 className="panel-title">Pack details</h2>
                <ul className="list-disc ml-6">
                    <li>Cards inside: {pack.cardsInside}</li>
                    <li>Available: {pack.isAvailable ? 'Yes' : 'No'}</li>
                </ul>
            </section>

            <section className="mt-6">
                <h2 className="panel-title">Possible drops by rarity</h2>
                <div className="mb-2">
                    <div className="bg-gray-200 rounded p-2 flex items-center justify-between text-sm font-semibold text-gray-800">
                        <div>Drop rate chance</div>
                        <div>Pity</div>
                    </div>
                </div>

                {details?.probabilities && (
                    <div className="mb-4 card-grid">
                        {[
                            { id: 5, name: 'Exalted', pct: details.probabilities.exaltedPercentage, key: 'Exalted', threshold: pack.pityTimerThresholdExalted },
                            { id: 4, name: 'Legendary', pct: details.probabilities.legendaryPercentage, key: 'Legendary', threshold: pack.pityTimerThresholdLegendary },
                            { id: 3, name: 'Epic', pct: details.probabilities.epicPercentage, key: 'Epic', threshold: pack.pityTimerThresholdEpic },
                            { id: 2, name: 'Rare', pct: details.probabilities.rarePercentage, key: 'Rare', threshold: pack.pityTimerThresholdRare },
                            { id: 1, name: 'Common', pct: details.probabilities.commonPercentage, key: 'Common', threshold: pack.pityTimerThresholdCommon },
                        ].map(r => {
                            const colors: Record<number, string> = {
                                1: 'bg-gray-800',
                                2: 'bg-green-700',
                                3: 'bg-purple-700',
                                4: 'bg-yellow-600',
                                5: 'bg-pink-600'
                            };
                            const current = details.pityCounters?.[r.key] ?? 0;
                            const threshold = r.threshold ?? null;
                            const remaining = threshold !== null ? Math.max(0, (threshold as number) - current) : null;
                            return (
                                <div key={r.id} className="">
                                    <div className="text-white font-bold text-2xl mb-1">{r.name}</div>
                                    <div className={`${colors[r.id]} rounded p-3 flex items-center justify-between`}>
                                        <div className="text-white font-semibold text-xl">{Number(r.pct).toFixed(2)}%</div>
                                        <div className="text-white text-lg">
                                            {threshold !== null ? (
                                                <span>{current}/{threshold} {remaining === 0 ? '(guaranteed next pack)' : `(guaranteed in ${remaining} packs)`}</span>
                                            ) : (
                                                <span>—</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                {poolLoading && <div>Loading drops…</div>}
                {!poolLoading && cards && cards.length === 0 && <div>No cards defined for this pack.</div>}
                {!poolLoading && cards && cards.length > 0 && (
                    <div className="flex flex-col gap-6">
                        {Object.values(cards.reduce((acc, c) => {
                            const k = String(c.rarityId);
                            if (!acc[k]) acc[k] = { rarity: c.rarity, items: [] as Card[] } as any;
                            acc[k].items.push(c);
                            return acc;
                        }, {} as Record<string, { rarity: any, items: Card[] }>)).sort((a, b) => (b.rarity?.id ?? 0) - (a.rarity?.id ?? 0)).map(group => (
                            <div key={group.rarity?.id ?? Math.random()} className="">
                                <div className="mb-2 flex items-center gap-3">
                                    <span className="font-semibold">{group.rarity?.name ?? `Rarity ${group.rarity?.id ?? ''}`}</span>
                                    <span className="text-sm text-gray-500">({group.items.length})</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {group.items.map(card => (
                                        <CardVisual
                                            key={card.id}
                                            card={card}
                                            quantity={1}
                                            className="w-full"
                                            isLarge={true}
                                            handleClick={() => handleOverlayOpen(card)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {isOverlayVisible && selectedCard && (
                    <Overlay onClose={handleOverlayClose} card={selectedCard} quantity={selectedQuantity ?? undefined} onActionComplete={refreshPackData} />
                )}
            </section>
        </div>
    );
}