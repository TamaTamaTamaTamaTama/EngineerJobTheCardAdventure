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

            setPackOpenResponse(response);
            setActivePackId(id);
            setActivePackCount(count);
        } catch (error) {
            console.error("Failed to open pack for beta:", error);
            showError(error);
        }
    }

    return (
        <div className="panel-stack">
            {loading && <p>Loading...</p>}

            {!loading && !error && (
                <div className="grid-inventory">
                    {packs
                        .filter(pack => (inventoryCounts[pack.id] ?? 0) > 0)
                        .map(pack => {
                            const count = inventoryCounts[pack.id] ?? 0;

                            return (
                                <div key={pack.id} className="inventory-card">

                                    <div className="relative w-full" style={{ paddingBottom: '100%' }}>
                                        <PackImage
                                            path={pack.imagePath ?? (pack as any).ImagePath ?? 'placeholder.jpg'}
                                            alt={pack.name}
                                            fit="contain"
                                            className="abs-img"
                                        />
                                    </div>

                                    <div className="absolute top-2 right-2">
                                        <span className="badge">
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
                                            label="Open pack"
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

            {dialogMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded p-4 shadow max-w-md mx-4">
                        <div className="text-lg font-semibold mb-2">Whoops</div>
                        <div className="mb-4 break-words">{dialogMessage}</div>
                        <div className="text-right">
                            <button
                                className="px-3 py-1 rounded bg-blue-600 text-white"
                                onClick={() => setDialogMessage(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
