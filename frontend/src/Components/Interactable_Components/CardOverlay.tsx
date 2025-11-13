import { useState, useEffect } from "react";
import { Card } from "../Types/card.types";
import { My_button } from "./Button";
import { CardVisual } from "./Card";
import { cardServiceInstance } from "../../Services/cardService";
import { Rarity } from "../Types/card.types";

type OverlayProps = {
    onClose: () => void;
    card: Card;
    quantity?: number;
};

function HandleCraft(card: Card) {
    console.log("Crafting card of rarity:", card.rarityId);
}

function HandleDisenchantGold(card: Card) {
    console.log("Destroying for gold:", card.rarityId);
}

function HandleDisenchantDust(card: Card) {
    console.log("Destroying for dust:", card.rarityId);
}

export const Overlay = (props: OverlayProps) => {
    const [rarities, setRarities] = useState<Rarity[]>([]);
    const [rarity, setRarity] = useState<Rarity | null>(null);

    useEffect(() => {
        const fetchRarities = async () => {
            try {
                const fetched = await cardServiceInstance.fetchAllRarities();
                setRarities(fetched);

                const matched = fetched.find((r: Rarity) => r.id === props.card.rarityId) || null;
                setRarity(matched);

                console.log("Fetched rarities:", fetched);
                console.log("Matched rarity:", matched);
            } catch (error) {
                console.error("Error fetching rarities:", error);
            }
        };
        fetchRarities();
    }, [props.card.rarityId]);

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
                            <>
                                <div className="flex flex-col gap-2">
                                    <My_button
                                        label={`Craft (${rarity.craftingCost} Gold)`}
                                        handleClick={() => HandleCraft(props.card)}
                                    />
                                    <My_button
                                        label={`Destroy for Gold (${rarity.disenchantGold})`}
                                        handleClick={() => HandleDisenchantGold(props.card)}
                                    />
                                    <My_button
                                        label={`Destroy for Dust (${rarity.disenchantDust})`}
                                        handleClick={() => HandleDisenchantDust(props.card)}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
