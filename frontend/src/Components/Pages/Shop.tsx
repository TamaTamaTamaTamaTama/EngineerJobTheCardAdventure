import { My_button } from "../Interactable_Components/Button";
import { useCoins } from '../Context/CoinContext';
import { useAuth } from '../Context/AuthContext';
import React, { useEffect, useState } from "react";
import { CardPack } from "../Types/cardpack.types";
import { cardPackServiceInstance } from "../../Services/cardPackService";
import { InventoryService } from "../../Services/inventoryService";
import PackImage from "../Interactable_Components/ImagePathBuilder";
import { useNavigate } from "react-router-dom";

export default function Shop() {
    const { coinState, forceSync } = useCoins();
    const coins = coinState.totalCoins;
    const [packs, setPacks] = useState<CardPack[]>([]);
    const [inventoryCounts, setInventoryCounts] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [buyingPackId, setBuyingPackId] = useState<number | null>(null);
    const [quantityMap, setQuantityMap] = useState<Record<number, number>>({});
    const { isAuthenticated } = useAuth();
    const inventoryService = new InventoryService();

    const fetchInventoryCounts = async () => {
        const counts = await inventoryService.fetchInventoryCounts();
        setInventoryCounts(counts);
    }


    const navigate = useNavigate();

    function handlePackInspect(pack_name: string) {
        navigate(`/pack-inventory/${pack_name}`);
    }

    useEffect(() => {
        let mounted = true;

        const init = async () => {
            try {
                if (coinState.pendingCoins > 0) {
                    await forceSync();
                }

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
            <div className="p-4">Loading card packs…</div>
        );
    }

    if (error) {
        return (
            <div className="p-4 text-red-600">Error: {error}</div>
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

            const { purchase, coins: coinsPayload } = await inventoryService.buyPack(packId, q);


            try {
                await forceSync();
            } catch (syncErr) {

                console.error('forceSync failed after purchase', syncErr);
            }


            setError('');
            setQuantityMap(prev => ({ ...prev, [packId]: 0 }));


            try {
                await fetchInventoryCounts();
            } catch (e) {
                console.error('Failed to refresh inventory counts after purchase', e);
            }

        } catch (err: any) {

            setError(err?.message || 'Purchase failed');

            try { await forceSync(); } catch (_) { }
        } finally {
            setBuyingPackId(null);
        }
    };


    return (
        <div className="flex flex-col gap-4 p-4 border-2">
            <p>Available coins to spend: {coinState.totalCoins}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                {packs.map(pack => {

                    const imgClass = "w-full h-48 md:h-56 lg:h-64 object-cover object-center rounded bg-gray-100";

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
                        <div key={pack.id} className="border rounded p-3 flex flex-col justify-between">
                            <div className="mb-2">
                                <a href={pack.imagePath ?? (pack as any).ImagePath ?? '/Images/CardPackCovers/placeholder.jpg'} target="_blank" rel="noopener noreferrer">
                                    <PackImage path={pack.imagePath ?? (pack as any).ImagePath ?? 'placeholder.jpg'} alt={pack.name} className={imgClass} />
                                </a>
                            </div>
                            <div>
                                <h3 className="font-semibold">{pack.name}</h3>
                                <p className="text-sm text-gray-600">Price: {pack.price}</p>
                                <p className="text-sm">{pack.description}</p>
                            </div>

                            <div className="mt-3 flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                    <button className="px-2 py-1 border rounded" onClick={dec} aria-label="decrease">-</button>
                                    <input type="number" className="w-20 p-1 border rounded text-center" value={qty} min={0} max={maxAffordable} onChange={onInputChange} />
                                    <button className="px-2 py-1 border rounded" onClick={inc} aria-label="increase">+</button>
                                    <button className="px-2 py-1 border rounded text-sm" onClick={reset} title="Reset to 0">Reset</button>
                                    <button className="px-2 py-1 border rounded text-sm" onClick={setMax} title={`Set to max (${maxAffordable})`}>Max</button>
                                </div>

                                <div className="gap-2 flex">
                                    <My_button label={buyingPackId === pack.id ? 'Purchasing...' : `Purchase (${qty})`} handleClick={async (e) => { e.preventDefault(); await handlePurchase(pack.id); }} disabled={qty <= 0 || qty > maxAffordable || buyingPackId === pack.id} loading={buyingPackId === pack.id}></My_button>
                                    <My_button label="Inspect pack" handleClick={() => { handlePackInspect(pack.name) }} />
                                </div>
                                {(inventoryCounts[pack.id] ?? 0) > 0 ? (
                                    <div className="text-sm text-gray-700">Currently unopened: {inventoryCounts[pack.id]}</div>
                                ) : null}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}