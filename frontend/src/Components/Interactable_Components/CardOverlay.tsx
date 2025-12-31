import { useState, useEffect } from "react";
import { useStats } from "../Context/StatContext";
import { Card } from "../Types/card.types";
import { My_button } from "./Button";
import { CardVisual } from "./Card";
import { cardServiceInstance } from "../../Services/cardService";
import { Rarity } from "../Types/card.types";
import MessageModal from "./MessageModal";

type OverlayProps = {
    onClose: () => void;
    card: Card;
    quantity?: number;
    onActionComplete?: () => void;
};

export const Overlay = (props: OverlayProps) => {
    const [rarities, setRarities] = useState<Rarity[]>([]);
    const [rarity, setRarity] = useState<Rarity | null>(null);
    const [loading, setLoading] = useState(false);
    const { statDisplay, reload } = useStats();
    const [dust, setDust] = useState<number>(statDisplay.premiumCurrency ?? 0);
    const [craftAmount, setCraftAmount] = useState<number>(1);
    const [disenchantAmount, setDisenchantAmount] = useState<number>(1);
    const [modalInfo, setModalInfo] = useState<{ title: string; message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        const fetchRarities = async () => {
            try {
                const fetched = await cardServiceInstance.fetchAllRarities();
                setRarities(fetched);
                const matched = fetched.find((r: Rarity) => r.id === props.card.rarityId) || null;
                setRarity(matched);
            } catch (error) {
            }
        };
        fetchRarities();
        setDust(statDisplay.premiumCurrency ?? 0);
    }, [props.card.rarityId, statDisplay.premiumCurrency]);

    const handleCraft = async (_e?: any) => {
        const qty = Math.max(1, craftAmount);
        if (loading) return;
        setLoading(true);
        try {
            const resp = await cardServiceInstance.craftCard(props.card.id, qty);
            const newBalance = resp?.newBalance ?? resp?.NewBalance;
            if (typeof newBalance !== 'undefined') {
                setDust(Number(newBalance));

                try { await reload(); } catch { }
            }
            if (props.onActionComplete) props.onActionComplete();
            props.onClose();
        } catch (e) {
            setModalInfo({ title: 'Error', message: 'Craft failed', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDisenchantGold = async (_e?: any) => {
        const qty = Math.max(1, disenchantAmount);
        if (loading) return;
        setLoading(true);
        try {
            const resp = await cardServiceInstance.disenchantCardGold(props.card.id, qty);
            const newBalanceGold = resp?.newBalance ?? resp?.NewBalance;
            if (typeof newBalanceGold !== 'undefined') {
                try { await reload(); } catch { }
            }
            if (props.onActionComplete) props.onActionComplete();
            props.onClose();
        } catch (e) {
            setModalInfo({ title: 'Error', message: 'Disenchant for coins failed', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDisenchantDust = async (_e?: any) => {
        const qty = Math.max(1, disenchantAmount);
        if (loading) return;
        setLoading(true);
        try {
            const resp = await cardServiceInstance.disenchantCardDust(props.card.id, qty);
            const newBalanceDust = resp?.newBalance ?? resp?.NewBalance;
            if (typeof newBalanceDust !== 'undefined') {
                setDust(Number(newBalanceDust));
                try { await reload(); } catch { }
            }
            if (props.onActionComplete) props.onActionComplete();
            props.onClose();
        } catch (e) {
            setModalInfo({ title: 'Error', message: 'Disenchant for dust failed', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const isOwned = props.quantity !== undefined && props.quantity > 0;
    const maxDisenchant = props.quantity ?? 0;
    const maxCraftable = rarity ? (rarity.craftingCost > 0 ? Math.floor(dust / rarity.craftingCost) : 0) : 0;

    return (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
            <div className="absolute top-4 right-4">
                <My_button label="Close Overlay" handleClick={props.onClose} />
            </div>

            <div className="flex items-center justify-center h-full p-4">
                <div className="flex flex-row items-start gap-6 max-w-[120rem]">
                    <CardVisual card={props.card} quantity={props.quantity} className="w-[min(72vw,40rem)] h-[86vh] max-h-[90vh]" isLarge={true} />

                    <div className="flex flex-col gap-4 text-white">
                        <div className="flex items-center gap-3">
                            <div className="text-4xl font-semibold underline">
                                {rarity ? rarity.name : "Loading..."}
                            </div>

                            {props.quantity !== undefined && (
                                <div className="ml-2 px-2 py-1 rounded-md bg-gray-800 text-yellow-300 text-sm font-semibold">
                                    Owned: {props.quantity}
                                </div>
                            )}
                        </div>

                        {rarity && (
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-4">
                                    <My_button
                                        label={`-`}
                                        handleClick={() => setCraftAmount(Math.max(1, craftAmount - 1))}
                                        disabled={loading || craftAmount <= 1}
                                        className="px-4 py-3 text-lg"
                                    />
                                    <div className="px-4 py-2 bg-gray-800 rounded text-lg" style={{ minWidth: '140px', textAlign: 'center' }}>Craft: {craftAmount}</div>
                                    <My_button
                                        label={`+`}
                                        handleClick={() => setCraftAmount(Math.min(Math.max(1, craftAmount + 1), Math.max(1, maxCraftable)))}
                                        disabled={loading || maxCraftable <= 0}
                                        className="px-4 py-3 text-lg"
                                    />
                                    <div className="text-base text-gray-300">Cost per: {rarity.craftingCost} Dust — Max: {maxCraftable}</div>
                                </div>
                                <My_button
                                    label={`Craft ${craftAmount} for Dust (${rarity.craftingCost * craftAmount})`}
                                    handleClick={handleCraft}
                                    disabled={loading || maxCraftable <= 0 || craftAmount <= 0 || (rarity.craftingCost * craftAmount) > dust}
                                    className="px-6 py-3 text-lg"
                                    style={{ backgroundColor: '#9333ea', color: '#fff' }}
                                />
                                {isOwned && (
                                    <>
                                        <div className="flex items-center gap-4">
                                            <My_button
                                                label={`-`}
                                                handleClick={() => setDisenchantAmount(Math.max(1, disenchantAmount - 1))}
                                                disabled={loading || disenchantAmount <= 1}
                                                className="px-4 py-3 text-lg"
                                            />
                                            <div className="px-4 py-2 bg-gray-800 rounded text-lg" style={{ minWidth: '140px', textAlign: 'center' }}>Disenchant: {disenchantAmount}</div>
                                            <My_button
                                                label={`+`}
                                                handleClick={() => setDisenchantAmount(Math.min(maxDisenchant, disenchantAmount + 1))}
                                                disabled={loading || disenchantAmount >= maxDisenchant}
                                                className="px-4 py-3 text-lg"
                                            />
                                            <div className="text-base text-gray-300">Owned: {maxDisenchant}</div>
                                        </div>
                                        <My_button
                                            label={`Destroy ${disenchantAmount} for Coins (${rarity.disenchantGold * disenchantAmount})`}
                                            handleClick={handleDisenchantGold}
                                            disabled={loading || disenchantAmount <= 0}
                                            className="px-6 py-3 text-lg"
                                            style={{ backgroundColor: '#eab308', color: '#000' }}
                                        />
                                        <My_button
                                            label={`Destroy ${disenchantAmount} for Dust (${rarity.disenchantDust * disenchantAmount})`}
                                            handleClick={handleDisenchantDust}
                                            disabled={loading || disenchantAmount <= 0}
                                            className="px-6 py-3 text-lg"
                                            style={{ backgroundColor: '#9333ea', color: '#fff' }}
                                        />
                                    </>
                                )}
                            </div>
                        )}
                        <div className="mt-4 flex justify-center">
                            <div className="bg-gray-800/60 text-gray-200 italic rounded-md p-4 max-w-[40rem] text-xl min-h-[5rem] text-center">
                                {props.card.flavorText ?? props.card.description ?? ""}
                            </div>
                        </div>
                    </div>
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
    );
};
