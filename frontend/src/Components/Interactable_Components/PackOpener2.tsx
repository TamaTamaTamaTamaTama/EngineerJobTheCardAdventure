import React, { useEffect, useState } from "react";
import { CardPackOpenResponse } from "../Types/cardpack.types";
import { Card } from "../Types/card.types";
import { CardVisual } from "./Card";
import { cardPackServiceInstance } from "../../Services/cardPackService";

type PackOpenerProps = {
    packId: number;
    packCount: number;
    onClose?: () => void;
    onOpened?: (response: CardPackOpenResponse) => void;
    initialResponse?: CardPackOpenResponse | null;
};

export default function PackOpener(props: PackOpenerProps) {
    const { packId, packCount, onClose, onOpened, initialResponse } = props;
    const [cards, setCards] = useState<Card[]>([]);
    const [loading, setLoading] = useState(true);
    const [packResponse, setPackResponse] = useState<CardPackOpenResponse | null>(null);

    useEffect(() => {
        let mounted = true;
        setLoading(true);

        if (initialResponse) {
            const response = initialResponse;
            const opened = response.cardsOpened ?? [];
            if (!mounted) return;
            setCards(opened);
            setPackResponse(response);
            setLoading(false);

            return () => { mounted = false; };
        }

        cardPackServiceInstance.OpenPack(packId).then(response => {
            if (!mounted) return;
            const opened = response.cardsOpened ?? [];
            setCards(opened);
            setPackResponse(response);
            setLoading(false);

        }).catch(err => {
            console.error("Failed to open pack:", err);
            if (!mounted) return;
            setCards([]);
            setPackResponse(null);
            setLoading(false);
        });

        return () => { mounted = false; };
    }, [packId, packCount, initialResponse, onOpened]);

    return (
        <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/40" />

            <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="relative w-full max-w-6xl">
                    <button
                        onClick={() => {
                            // Only notify parent that the pack was opened when user explicitly closes the modal.
                            if (packResponse && onOpened) onOpened(packResponse);
                            if (onClose) onClose();
                        }}
                        className="absolute -top-3 -right-3 z-50 bg-gray-800/80 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-700"
                        aria-label="Close"
                    >
                        ✕
                    </button>

                    <div className="mx-auto w-full bg-gray-900/70 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6 text-center">
                            <h2 className="text-2xl font-bold text-white mb-2">Pack Opened</h2>
                            <p className="text-sm text-gray-200/80 mb-4">Here are the cards you received</p>
                        </div>

                        <div className="max-h-[70vh] overflow-auto p-6">
                            {loading ? (
                                <div className="text-white text-center py-12">Loading…</div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                    {cards.map((card, idx) => (
                                        <div key={idx} className="w-full">
                                            <CardVisual card={card} quantity={1} compact={false} isLarge={false} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-gray-800/40 flex justify-end gap-2">
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
