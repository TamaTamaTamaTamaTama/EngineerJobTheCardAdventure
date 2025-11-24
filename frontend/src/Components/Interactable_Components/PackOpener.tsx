import { useState, useEffect, useRef } from "react";
import { CardPackOpenResponse } from "../Types/cardpack.types";
import { Card } from "../Types/card.types";
import { motion, PanInfo } from "framer-motion";
import { CardVisual } from "./Card";
import { cardPackServiceInstance } from "../../Services/cardPackService";

type PackOpenerProps = {
    packId: number;
    packCount: number;
    onClose?: () => void;
    onOpened?: (response: CardPackOpenResponse) => void;
    initialResponse?: CardPackOpenResponse | null;
};

function generateCardPositions(count: number, width: number, height: number, cardW: number, cardH: number) {
    const positions: { x: number; y: number; r: number }[] = [];
    const pad = 24;
    const minDist = Math.max(cardW, cardH) * 0.95;

    function tooClose(x: number, y: number) {
        return positions.some(p => {
            const dx = p.x - x;
            const dy = p.y - y;
            return Math.sqrt(dx * dx + dy * dy) < minDist;
        });
    }

    const maxX = Math.max(0, width - cardW - pad * 2);
    const maxY = Math.max(0, height - cardH - pad * 2);

    for (let i = 0; i < count; i++) {
        let x = pad;
        let y = pad;
        let tries = 0;
        do {
            x = pad + Math.random() * maxX;
            y = pad + Math.random() * maxY;
            tries++;
            if (tries > 400) break;
        } while (tooClose(x, y));
        positions.push({ x, y, r: (Math.random() - 0.5) * 20 });
    }

    return positions;
}

export default function PackOpener(props: PackOpenerProps) {
    const { packId, packCount, onClose, onOpened } = props;
    const [opened, setOpened] = useState<Card[] | null>(null);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const [positions] = useState(() => [] as { x: number; y: number; r: number }[]);
    const [positionsState, setPositions] = useState(positions);
    const [packResponse, setPackResponse] = useState<CardPackOpenResponse | null>(null);
    const [flipped, setFlipped] = useState<boolean[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let mounted = true;
        setLoading(true);

        if (props.initialResponse) {
            const r = props.initialResponse;
            const cards = r.cardsOpened ?? [];
            if (!mounted) return;
            setOpened(cards);
            setFlipped(Array(cards.length).fill(false));
            const w = containerRef.current?.clientWidth ?? window.innerWidth;
            const h = containerRef.current?.clientHeight ?? window.innerHeight;
            setPositions(generateCardPositions(cards.length, w, h, 224, 416));
            setPackResponse(r);
            setLoading(false);
            return () => { mounted = false; };
        }

        cardPackServiceInstance.OpenPack(packId).then(response => {
            if (!mounted) return;
            const cards = response.cardsOpened ?? [];
            setOpened(cards);
            setFlipped(Array(cards.length).fill(false));
            const w = containerRef.current?.clientWidth ?? window.innerWidth;
            const h = containerRef.current?.clientHeight ?? window.innerHeight;
            setPositions(generateCardPositions(cards.length, w, h, 224, 416));
            setPackResponse(response);
            setLoading(false);
        }).catch((error) => {
            if (!mounted) return;
            console.error("Failed to open pack:", error);
            setOpened(null);
            setPackResponse(null);
            setLoading(false);
        });

        return () => { mounted = false; };
    }, [packCount, packId, props.initialResponse]);

    return (
        <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/60" />
            <div ref={containerRef} className="absolute inset-0 overflow-hidden">
                <button
                    onClick={() => {
                        if (packResponse && onOpened) onOpened(packResponse);
                        if (onClose) onClose();
                    }}
                    className="absolute top-4 right-4 z-50 bg-gray-800/60 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-700"
                    aria-label="Close"
                >
                    ✕
                </button>
                {positionsState.map((pos, i) => {
                    const card = opened?.[i];
                    if (!card) return null;

                    return (
                        <motion.div
                            key={i}
                            className="absolute w-56 h-[26rem] perspective-1000"
                            style={{ x: pos.x, y: pos.y, rotate: pos.r }}
                            drag
                            dragConstraints={containerRef}
                            dragElastic={0.04}
                            dragMomentum={false}
                            onDragEnd={(_e: any, info: PanInfo) => {
                                const offsetX = info.offset.x;
                                const offsetY = info.offset.y;
                                const cardW = 224;
                                const cardH = 416;
                                const containerW = containerRef.current?.clientWidth ?? window.innerWidth;
                                const containerH = containerRef.current?.clientHeight ?? window.innerHeight;
                                let newX = pos.x + offsetX;
                                let newY = pos.y + offsetY;
                                newX = Math.max(0, Math.min(newX, containerW - cardW));
                                newY = Math.max(0, Math.min(newY, containerH - cardH));
                                setPositions(prev => {
                                    const next = [...(prev ?? [])];
                                    next[i] = { x: newX, y: newY, r: pos.r };
                                    return next;
                                });
                            }}
                        >
                            {(() => {
                                const isFlipped = flipped[i] ?? false;
                                const handleFlip = () => {
                                    setFlipped(prev => {
                                        const next = [...(prev ?? [])];
                                        next[i] = true;
                                        return next;
                                    });
                                };

                                return (
                                    <motion.div
                                        onClick={handleFlip}
                                        initial={{ rotateY: 0 }}
                                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                                        transition={{ duration: 0.6 }}
                                        className="relative w-full h-full cursor-grab"
                                        style={{ transformStyle: 'preserve-3d' }}
                                    >
                                        <div style={{ backfaceVisibility: 'hidden' }} className="absolute inset-0">
                                            {(() => {
                                                const raw = (card.cardPack?.imagePathBack ?? card.cardPack?.ImagePathBack ?? card.cardPack?.ImagePath ?? "").toString().trim();
                                                const backendBase = (process.env.REACT_APP_API_BASE || "http://localhost:5000").replace(/\/$/, "");
                                                let src = "";
                                                if (!raw) {
                                                    src = `${backendBase}/Images/CardBackCovers/placeholderCard.jpg`;
                                                } else if (/^https?:\/\//i.test(raw)) {
                                                    src = raw;
                                                } else if (raw.startsWith("/")) {
                                                    src = `${backendBase}${raw}`;
                                                } else {
                                                    src = `${backendBase}/Images/CardBackCovers/${raw}`;
                                                }

                                                return (
                                                    <img
                                                        src={src}
                                                        alt={card.cardPack?.name ?? "card back"}
                                                        className="w-full h-full object-cover rounded"
                                                        draggable={false}
                                                        onDragStart={(e) => e.preventDefault()}
                                                        onError={(e: any) => {

                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = `${backendBase}/Images/CardBackCovers/placeholderCard.jpg`;
                                                        }}
                                                    />
                                                );
                                            })()}
                                        </div>

                                        <div style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }} className="absolute inset-0">
                                            <div className="w-full h-full" draggable={false} onDragStart={(e) => e.preventDefault()}>
                                                <CardVisual card={card} quantity={1} />
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })()}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
