import { My_button } from "../Interactable_Components/Button";
import { useAuth } from '../Context/AuthContext';
import React, { useEffect, useState } from "react";
import { CardPack } from "../Types/cardpack.types";
import { cardPackServiceInstance } from "../../Services/cardPackService";
import { inventoryServiceInstance } from "../../Services/inventoryService";
import { useNavigate } from "react-router-dom";
import { useStats } from '../Context/StatContext';

export default function Shop() {
    const { statDisplay, reload: reloadStats, overlay } = useStats();
    const coins = statDisplay.totalCoins ?? 0;
    const [packs, setPacks] = useState<CardPack[]>([]);
    const [inventoryCounts, setInventoryCounts] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [buyingPackId, setBuyingPackId] = useState<number | null>(null);
    const [quantityMap, setQuantityMap] = useState<Record<number, number>>({});
    const { isAuthenticated } = useAuth();

    const fetchInventoryCounts = async () => {
        const counts = await inventoryServiceInstance.fetchInventoryCounts();
        setInventoryCounts(counts);
    }


    const navigate = useNavigate();

    function handlePackInspect(pack_name: string) {
        navigate(`/shop/${encodeURIComponent(pack_name)}`);
    }

    useEffect(() => {
        let mounted = true;

        const init = async () => {
            try {

                const fetched = await cardPackServiceInstance.getAvailablePacks();

                if (!mounted) return;

                setPacks(fetched);

                if (isAuthenticated) {
                    try {
                        await fetchInventoryCounts();
                    } catch (e) {
                        console.error('Failed to fetch inventory counts on init', e);
                    }
                }
            }
            catch (e: any) {
                if (!mounted) return;
                setError(e.message || "Failed to load card packs");
            }
            finally {
                if (!mounted) return;
                setLoading(false);
            }
        }

        init();

        return () => {
            mounted = false;
        };

    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        let mounted = true;
        (async () => {
            if (!mounted) return;
            try { await fetchInventoryCounts(); } catch (e) { console.error(e); }
        })();
        return () => { mounted = false; };
    }, [isAuthenticated]);

    if (loading) {
        return (
            <div className="section-info">Loading card packs...</div>
        );
    }

    if (error) {
        return (
            <div className="section-info text-destructive">Error: {error}</div>
        );
    }

    const handlePurchase = async (packId: number) => {
        const q = quantityMap[packId] ?? 0;

        if (q <= 0) {
            setError('Please choose a quantity greater than 0');
            return;
        }
        const pack = packs.find(pack => pack.id === packId);
        if (!pack) {
            setError('Pack not found');
            setBuyingPackId(null);
            return;
        }

        const price = pack.price ?? 0;
        const maxAffordable = price > 0 ? Math.floor((coins ?? 0) / price) : Infinity;
        if (q > maxAffordable) {
            setError('You cannot afford that many packs');
            return;
        }


        setBuyingPackId(packId);

        try {

            const { purchase, coins: coinsPayload } = await inventoryServiceInstance.buyPack(packId, q);

            setError('');
            setQuantityMap(prev => ({ ...prev, [packId]: 0 }));

            try {
                await fetchInventoryCounts();
            } catch (e) {
                console.error('Failed to refresh inventory counts after purchase', e);
            }

            try {
                if (coinsPayload && (typeof coinsPayload.totalCoins !== 'undefined')) {

                    await reloadStats();
                } else {

                    await reloadStats();
                }
            } catch (e) {
                console.warn('Failed to reload stats after purchase', e);
            }

        } catch (err: any) {

            setError(err?.message || 'Purchase failed');

        } finally {
            setBuyingPackId(null);
        }
    };


    return (
        <div className="panel-stack">

            <div className="grid-cards mt-4">
                {packs.map(pack => {

                    const imgClass = "pack-img";

                    const maxAffordable = pack.price > 0 ? Math.floor((coins ?? 0) / pack.price) : 9999;
                    const qty = quantityMap[pack.id] ?? 0;

                    const setQty = (val: number) => {
                        const v = Math.max(0, Math.min(val, maxAffordable));
                        setQuantityMap(prev => ({ ...prev, [pack.id]: v }));
                    };

                    const dec = () => setQty((quantityMap[pack.id] ?? 0) - 1);
                    const inc = () => setQty((quantityMap[pack.id] ?? 0) + 1);
                    const reset = () => setQty(0);
                    const setMax = () => setQty(maxAffordable);

                    const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                        const parsed = parseInt(e.target.value || '0', 10);
                        if (isNaN(parsed)) return;
                        setQty(parsed);
                    };

                    return (
                        <div key={pack.id} className="pack-card">
                            <div className="mb-2">
                                <a href={pack.imagePath ?? (pack as any).ImagePath ?? '/Images/CardPackCovers/Placeholder.jpg'} target="_blank" rel="noopener noreferrer">
                                    <img
                                        src={pack.imagePath ?? (pack as any).ImagePath ?? '/Images/CardPackCovers/Placeholder.jpg'}
                                        alt={pack.name}
                                        className="pack-img object-contain"
                                        draggable={false} />
                                </a>
                            </div>
                            <div>
                                <h3 className="panel-title">{pack.name}</h3>
                                <p className="text-lg font-semibold text-yellow-500">{pack.price.toLocaleString()} coins</p>
                                <p className="muted-desc">{pack.description}</p>
                            </div>

                            <div className="controls-row">
                                <div className="inline-controls">
                                    <button className="small-btn" onClick={dec} aria-label="decrease">-</button>
                                    <input type="number" className="input-small" value={qty} min={0} max={maxAffordable} onChange={onInputChange} />
                                    <button className="small-btn" onClick={inc} aria-label="increase">+</button>
                                    <button className="small-btn" onClick={reset} title="Reset to 0">Reset</button>
                                    <button className="small-btn" onClick={setMax} title={`Set to max (${maxAffordable})`}>Max</button>
                                </div>

                                <div className="min-h-[2rem]">
                                    {qty > 0 && (
                                        <div className="text-lg font-semibold mb-2 text-primary">
                                            Buy {qty} for {(qty * pack.price).toLocaleString()} coins?
                                        </div>
                                    )}
                                </div>

                                <div className="gap-2 flex">
                                    <My_button label={buyingPackId === pack.id ? 'Purchasing...' : `Purchase (${qty})`} handleClick={async (e) => { e.preventDefault(); await handlePurchase(pack.id); }} disabled={qty <= 0 || qty > maxAffordable || buyingPackId === pack.id} loading={buyingPackId === pack.id}></My_button>
                                    <My_button label="Inspect pack" handleClick={() => { handlePackInspect(pack.normalizedName) }} />
                                </div>
                                {(inventoryCounts[pack.id] ?? 0) > 0 ? (
                                    <div className="muted">Currently unopened: {inventoryCounts[pack.id]}</div>
                                ) : null}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}