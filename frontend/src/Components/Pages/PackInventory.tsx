import { CardPack } from "../Types/cardpack.types";
import { useEffect, useState } from "react";
import { InventoryService } from "../../Services/inventoryService";
import PackImage from "../Interactable_Components/ImagePathBuilder";
import { My_button } from "../Interactable_Components/Button";
import { useNavigate } from "react-router-dom";

export function PackInventory() {
    const [packs, setPacks] = useState<CardPack[]>([]);
    const [inventoryCounts, setInventoryCounts] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        let mounted = true;
        const init = async () => {
            try {
                const inventoryService = new InventoryService();
                const items = await inventoryService.fetchInventory();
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
        }

        init();

        return () => {
            mounted = false;
        };
    }, []);


    const navigate = useNavigate();

    function handlePackOpening(pack_id: number) {
        const pack_id_string = String(pack_id);
        navigate(`/pack-inventory/${pack_id_string}`);
    }


    return (
        <div className="flex flex-col gap-4 p-4 border-2">
            {loading && <p>Loading...</p>}
            {!loading && !error && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {packs.map(pack => {
                        const qty = inventoryCounts[pack.id] ?? 0;
                        return (
                            <div key={pack.id} className="relative bg-white rounded shadow overflow-hidden">

                                <div className="relative w-full" style={{ paddingBottom: '100%' }}>
                                    <PackImage path={pack.imagePath ?? (pack as any).ImagePath ?? 'placeholder.jpg'} alt={pack.name} className="absolute inset-0 w-full h-full object-cover" />
                                </div>


                                <div className="absolute top-2 right-2">
                                    <span className="inline-flex items-center px-2 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-full shadow">{qty}</span>
                                </div>

                                <div className="p-2 border-t">
                                    <div className="text-sm font-medium text-gray-800 truncate">{pack.name}</div>
                                </div>

                                <div>
                                    <My_button label="Inspect pack" handleClick={() => { handlePackOpening(pack.id) }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {error && <p className="text-red-500">{error}</p>}
        </div>
    )
}

