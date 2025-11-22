import { CardPack } from "../Types/cardpack.types";
import { useEffect, useState } from "react";
import { inventoryServiceInstance } from "../../Services/inventoryService";
import PackImage from "../Interactable_Components/ImagePathBuilder";
import { My_button } from "../Interactable_Components/Button";
import { cardPackServiceInstance } from "../../Services/cardPackService";
import PackOpener from "../Interactable_Components/PackOpener";

export function PackInventory() {
    const [packs, setPacks] = useState<CardPack[]>([]);
    const [inventoryCounts, setInventoryCounts] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    const [activePackId, setActivePackId] = useState<number | null>(null);
    const [activePackCount, setActivePackCount] = useState<number>(1);
    const [packOpenResponse, setPackOpenResponse] = useState<any | null>(null);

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
        }).catch(error => {
            console.error("Failed to open pack:", error);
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

            setPackOpenResponse(response);
            setActivePackId(id);
            setActivePackCount(count);
        } catch (error) {
            console.error("Failed to open pack for beta:", error);
        }
    }

    return (
        <div className="flex flex-col gap-4 p-4 border-2">
            {loading && <p>Loading...</p>}

            {!loading && !error && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {packs
                        .filter(pack => (inventoryCounts[pack.id] ?? 0) > 0)
                        .map(pack => {
                            const count = inventoryCounts[pack.id] ?? 0;

                            return (
                                <div key={pack.id} className="relative bg-white rounded shadow overflow-hidden">

                                    <div className="relative w-full" style={{ paddingBottom: '100%' }}>
                                        <PackImage
                                            path={pack.imagePath ?? (pack as any).ImagePath ?? 'placeholder.jpg'}
                                            alt={pack.name}
                                            className="absolute inset-0 w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="absolute top-2 right-2">
                                        <span className="inline-flex items-center px-2 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-full shadow">
                                            {count}
                                        </span>
                                    </div>

                                    <div className="p-2 border-t">
                                        <div className="text-sm font-medium text-gray-800 truncate">{pack.name}</div>
                                    </div>

                                    <div className="flex flex-col gap-1 p-2">
                                        <My_button
                                            label="Quick Open"
                                            handleClick={() => { handlePackOpening(pack.id) }}
                                            disabled={count <= 0}
                                        />
                                        <My_button
                                            label="Animation Open"
                                            handleClick={() => { handleAnimationOpening(pack.id, 1) }}
                                            disabled={count <= 0}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                </div>
            )}

            {error && <p className="text-red-500">{error}</p>}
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
        </div>
    );
}
