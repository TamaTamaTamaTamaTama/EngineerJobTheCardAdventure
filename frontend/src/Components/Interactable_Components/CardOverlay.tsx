import { useState, useEffect } from "react";
import { Card } from "../Types/card.types";
import { My_button } from "./Button";
import { CardVisual } from "./Card";
import { cardServiceInstance } from "../../Services/cardService";
import { coinServiceInstance } from "../../Services/coinService";
import { Rarity } from "../Types/card.types";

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
    const [dust, setDust] = useState<number>(0);
    const [craftAmount, setCraftAmount] = useState<number>(1);
    const [disenchantAmount, setDisenchantAmount] = useState<number>(1);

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
        const fetchDust = async () => {
            try {
                const coins = await coinServiceInstance.getCoins();
                setDust(coins.premiumCurrency ?? 0);
            } catch (e) {
                setDust(0);
            }
        };
        fetchDust();
    }, [props.card.rarityId]);

    const handleCraft = async (_e?: any) => {
        const qty = Math.max(1, craftAmount);
        if (loading) return;
        setLoading(true);
        try {
            await cardServiceInstance.craftCard(props.card.id, qty);
            if (props.onActionComplete) props.onActionComplete();
            props.onClose();
        } catch (e) {
            alert("Craft failed");
        } finally {
            setLoading(false);
        }
    };

    const handleDisenchantGold = async (_e?: any) => {
        const qty = Math.max(1, disenchantAmount);
        if (loading) return;
        setLoading(true);
        try {
            await cardServiceInstance.disenchantCardGold(props.card.id, qty);
            if (props.onActionComplete) props.onActionComplete();
            props.onClose();
        } catch (e) {
            alert("Disenchant for gold failed");
        } finally {
            setLoading(false);
        }
    };

    const handleDisenchantDust = async (_e?: any) => {
        const qty = Math.max(1, disenchantAmount);
        if (loading) return;
        setLoading(true);
        try {
            await cardServiceInstance.disenchantCardDust(props.card.id, qty);
            if (props.onActionComplete) props.onActionComplete();
            props.onClose();
        } catch (e) {
            alert("Disenchant for dust failed");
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

            <div className="flex items-center justify-center h-full">
                <div className="transform scale-150 flex flex-row items-start gap-6">
                    <CardVisual card={props.card} quantity={props.quantity} />

                    <div className="flex flex-col gap-4 text-white">
                        <div className="flex items-center gap-3">
                            <div className="text-lg font-semibold underline">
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
                                <div className="flex items-center gap-2">
                                    <My_button
                                        label={`-`}
                                        handleClick={() => setCraftAmount(Math.max(1, craftAmount - 1))}
                                        disabled={loading || craftAmount <= 1}
                                    />
                                    <div className="px-2 py-1 bg-gray-800 rounded">Craft: {craftAmount}</div>
                                    <My_button
                                        label={`+`}
                                        handleClick={() => setCraftAmount(Math.min(Math.max(1, craftAmount + 1), Math.max(1, maxCraftable)))}
                                        disabled={loading || maxCraftable <= 0}
                                    />
                                    <div className="text-sm text-gray-300">Cost per: {rarity.craftingCost} Dust — Max: {maxCraftable}</div>
                                </div>
                                <My_button
                                    label={`Craft ${craftAmount} for Dust (${rarity.craftingCost * craftAmount})`}
                                    handleClick={handleCraft}
                                    disabled={loading || maxCraftable <= 0 || craftAmount <= 0 || (rarity.craftingCost * craftAmount) > dust}
                                />
                                {isOwned && (
                                    <>
                                        <div className="flex items-center gap-2">
                                            <My_button
                                                label={`-`}
                                                handleClick={() => setDisenchantAmount(Math.max(1, disenchantAmount - 1))}
                                                disabled={loading || disenchantAmount <= 1}
                                            />
                                            <div className="px-2 py-1 bg-gray-800 rounded">Disenchant: {disenchantAmount}</div>
                                            <My_button
                                                label={`+`}
                                                handleClick={() => setDisenchantAmount(Math.min(maxDisenchant, disenchantAmount + 1))}
                                                disabled={loading || disenchantAmount >= maxDisenchant}
                                            />
                                            <div className="text-sm text-gray-300">Owned: {maxDisenchant}</div>
                                        </div>
                                        <My_button
                                            label={`Destroy ${disenchantAmount} for Gold (${rarity.disenchantGold * disenchantAmount})`}
                                            handleClick={handleDisenchantGold}
                                            disabled={loading || disenchantAmount <= 0}
                                        />
                                        <My_button
                                            label={`Destroy ${disenchantAmount} for Dust (${rarity.disenchantDust * disenchantAmount})`}
                                            handleClick={handleDisenchantDust}
                                            disabled={loading || disenchantAmount <= 0}
                                        />
                                    </>
                                )}
                            </div>
                        )}
                        <div className="mt-2">
                            <div className="bg-gray-800/60 text-gray-200 text-sm italic rounded-md p-3 w-[28rem] max-w-full">
                                {props.card.flavorText ?? props.card.description ?? ""}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
