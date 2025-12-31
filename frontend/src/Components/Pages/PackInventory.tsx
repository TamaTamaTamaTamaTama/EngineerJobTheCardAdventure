import { CardPack, CardPackDetails } from "../Types/cardpack.types";
import { useEffect, useState } from "react";
import { inventoryServiceInstance } from "../../Services/inventoryService";
import PackImage from "../Interactable_Components/ImagePathBuilder";
import { My_button } from "../Interactable_Components/Button";
import { cardPackServiceInstance } from "../../Services/cardPackService";
import PackOpener from "../Interactable_Components/PackOpener";

export function PackInventory() {
    const [packs, setPacks] = useState<CardPack[]>([]);
    const [inventoryCounts, setInventoryCounts] = useState<Record<number, number>>({});
    const [packDetails, setPackDetails] = useState<Record<number, CardPackDetails>>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    const [activePackId, setActivePackId] = useState<number | null>(null);
    const [activePackCount, setActivePackCount] = useState<number>(1);
    const [packOpenResponse, setPackOpenResponse] = useState<any | null>(null);
    const [dialogMessage, setDialogMessage] = useState<string | null>(null);

    const extractShortMessage = (raw: any) => {
        try {
            let s = (raw?.message ?? String(raw ?? "") ?? "").toString();
            if (!s) return "Whoops — something went wrong.";
            s = s.split("\n")[0].trim();
            const parts = s.split(":");
            const last = parts[parts.length - 1].trim();
            return last || s;
        } catch (e) {
            return "Whoops — something went wrong.";
        }
    };

    const showError = (err: any) => {
        const short = extractShortMessage(err);
        setDialogMessage(short);
    };

    useEffect(() => {
        let mounted = true;
        const init = async () => {
            try {
                const items = await inventoryServiceInstance.fetchInventory();
                if (!mounted) return;

                const packsFromInventory: CardPack[] = items.map(i => i.cardPack).filter(Boolean) as CardPack[];
                setPacks(packsFromInventory);

                const counts: Record<number, number> = {};
                for (const item of items) {
                    const pid = item.cardPackId ?? item.cardPack?.id ?? null;
                    const qty = item.quantity ?? 0;
                    if (pid != null) counts[Number(pid)] = Number(qty);
                }
                setInventoryCounts(counts);

                const details: Record<number, CardPackDetails> = {};
                for (const pack of packsFromInventory) {
                    try {
                        const d = await cardPackServiceInstance.getPackDetails(pack.id);
                        if (!mounted) return;
                        details[pack.id] = d;
                    } catch {
                    }
                }
                setPackDetails(details);
            } catch (e) {
                if (!mounted) return;
                setError("Failed to load inventory");
            } finally {
                if (!mounted) return;
                setLoading(false);
            }
        };

        init();
        return () => {
            mounted = false;
        };
    }, []);

    function handlePackOpening(pack_id: number) {
        cardPackServiceInstance.OpenPack(pack_id).then(response => {
            const remaining = Number(response.remainingPacks ?? 0);
            setInventoryCounts(prev => {
                const next = { ...(prev ?? {}) } as Record<number, number>;
                if (remaining > 0) {
                    next[pack_id] = remaining;
                } else {
                    delete next[pack_id];
                }
                return next;
            });

            if (remaining <= 0) {
                setPacks(prev => (prev ?? []).filter(p => p.id !== pack_id));
            }

            if (response.updatedPityTimers) {
                setPackDetails(prev => {
                    const existing = prev[pack_id];
                    if (!existing) return prev;
                    return {
                        ...prev,
                        [pack_id]: {
                            ...existing,
                            pityCounters: response.updatedPityTimers
                        }
                    };
                });
            }
        }).catch(error => {
            console.error("Failed to open pack:", error);
            showError(error);
        });
    }

    async function handleAnimationOpening(id: number, count: number) {
        try {
            const response = await cardPackServiceInstance.OpenPack(id);
            const remaining = Number(response.remainingPacks ?? 0);
            setInventoryCounts(prev => {
                const next = { ...(prev ?? {}) } as Record<number, number>;
                if (remaining > 0) {
                    next[id] = remaining;
                } else {
                    delete next[id];
                }
                return next;
            });

            if (remaining <= 0) {
                setPacks(prev => (prev ?? []).filter(p => p.id !== id));
            }

            if (response.updatedPityTimers) {
                setPackDetails(prev => {
                    const existing = prev[id];
                    if (!existing) return prev;
                    return {
                        ...prev,
                        [id]: {
                            ...existing,
                            pityCounters: response.updatedPityTimers
                        }
                    };
                });
            }

            setPackOpenResponse(response);
            setActivePackId(id);
            setActivePackCount(count);
        } catch (error) {
            console.error("Failed to open pack for beta:", error);
            showError(error);
        }
    }

    const rarityColors: Record<string, string> = {
        Common: '#22c55e',
        Rare: '#38bdf8',
        Epic: '#a855f7',
        Legendary: '#eab308',
        Exalted: '#ec4899'
    };

    return (
        <div className="panel-stack">
            <h1 className="page-title" style={{ color: 'var(--card-foreground)' }}>Pack Inventory</h1>
            {loading && <p>Loading...</p>}

            {!loading && !error && (
                <div className="grid-cards">
                    {packs
                        .filter(pack => (inventoryCounts[pack.id] ?? 0) > 0)
                        .map(pack => {
                            const count = inventoryCounts[pack.id] ?? 0;
                            const details = packDetails[pack.id];
                            const probs = details?.probabilities;
                            const pity = details?.pityCounters;

                            return (
                                <div key={pack.id} className="pack-card" style={{ borderColor: 'var(--border)', borderWidth: '2px' }}>
                                    <div className="mb-2 relative">
                                        <PackImage
                                            path={pack.imagePath ?? (pack as any).ImagePath ?? 'placeholder.jpg'}
                                            alt={pack.name}
                                            fit="contain"
                                            className="pack-img"
                                        />
                                        <div className="absolute top-2 right-2">
                                            <span className="badge">{count}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="panel-title">{pack.name}</h3>
                                    </div>

                                    <div className="flex flex-col gap-1 text-xs mb-3" style={{ color: 'var(--card-foreground)' }}>
                                        <div className="font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>Drop Rates & Pity</div>
                                        {[
                                            { name: 'Exalted', pct: probs?.exaltedPercentage, threshold: pack.pityTimerThresholdExalted, counter: pity?.Exalted },
                                            { name: 'Legendary', pct: probs?.legendaryPercentage, threshold: pack.pityTimerThresholdLegendary, counter: pity?.Legendary },
                                            { name: 'Epic', pct: probs?.epicPercentage, threshold: pack.pityTimerThresholdEpic, counter: pity?.Epic },
                                            { name: 'Rare', pct: probs?.rarePercentage, threshold: pack.pityTimerThresholdRare, counter: pity?.Rare },
                                            { name: 'Common', pct: probs?.commonPercentage, threshold: pack.pityTimerThresholdCommon, counter: pity?.Common },
                                        ].map(r => (
                                            <div key={r.name} className="flex items-center justify-between py-1 px-2 rounded" style={{ backgroundColor: 'var(--muted)' }}>
                                                <span style={{ color: rarityColors[r.name], fontWeight: 600 }}>{r.name}</span>
                                                <span className="flex gap-2">
                                                    <span>{r.pct != null ? `${Number(r.pct).toFixed(1)}%` : '—'}</span>
                                                    <span style={{ color: 'var(--muted-foreground)' }}>
                                                        {r.threshold != null ? `${r.counter ?? 0}/${r.threshold}` : '—'}
                                                    </span>
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="controls-row">
                                        <div className="flex flex-col gap-2">
                                            <My_button
                                                label="Quick Open"
                                                handleClick={() => { handlePackOpening(pack.id) }}
                                                disabled={count <= 0}
                                            />
                                            <My_button
                                                label="Open Pack"
                                                handleClick={() => { handleAnimationOpening(pack.id, 1) }}
                                                disabled={count <= 0}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                </div>
            )}

            {error && <p className="text-red-400">{error}</p>}
            {activePackId !== null && (
                <PackOpener
                    packId={activePackId}
                    packCount={activePackCount}
                    initialResponse={packOpenResponse}
                    onClose={() => { setActivePackId(null); setPackOpenResponse(null); }}
                    onOpened={(response) => {
                        setActivePackId(null);
                        setPackOpenResponse(null);
                    }}
                />
            )}

            {dialogMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="panel rounded p-4 shadow max-w-md mx-4">
                        <div className="text-lg font-semibold mb-2" style={{ color: 'var(--card-foreground)' }}>Whoops</div>
                        <div className="mb-4 break-words" style={{ color: 'var(--card-foreground)' }}>{dialogMessage}</div>
                        <div className="text-right">
                            <My_button
                                label="Close"
                                handleClick={() => setDialogMessage(null)}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
