import React, { JSX, useEffect, useRef, useState } from "react";
import { Card } from "../Types/card.types";
import ImagePathBuilder from "./ImagePathBuilder";
import { DescriptionParser } from "./DescriptionParser";
import { Keyword } from "../Types/keyword.types";

type CardProps = {
    card: Card;
    handleClick?: (event: React.MouseEvent<HTMLDivElement>) => void | Promise<void>;
    quantity?: number;
    className?: string;
    isLarge?: boolean;
    compact?: boolean;
    flippable?: boolean;
    initiallyFlipped?: boolean;
    customImage?: React.ReactNode;
    keywords?: Keyword[];
};

const getRarityGradient = (rarityId: number, quantity?: number): string => {
    if (quantity === 0) return "from-gray-700 to-gray-900";
    switch (rarityId) {
        case 0: return "from-black to-black";
        case 1: return "from-green-600 to-green-900";
        case 2: return "from-sky-500 to-sky-900";
        case 3: return "from-purple-700 to-gray-900";
        case 4: return "from-yellow-600 via-yellow-500 to-yellow-900";
        case 5: return "from-pink-400 via-red-400 to-red-700";
        default: return "from-gray-800 to-gray-900";
    }
};

export const CardVisual = (props: CardProps): JSX.Element => {
    const [flipped, setFlipped] = useState<boolean>(!!props.initiallyFlipped);
    const descRef = useRef<HTMLDivElement | null>(null);
    const [descFontSize, setDescFontSize] = useState<number>(props.isLarge ? 20 : 16);

    useEffect(() => {
        const el = descRef.current;
        if (!el) return;
        const fs = props.isLarge ? 20 : 16;
        el.style.fontSize = fs + 'px';
        setDescFontSize(fs);
    }, [props.isLarge]);

    const isOwned = (props.quantity ?? 1) > 0;
    const backendBase = (process.env.REACT_APP_API_BASE || "http://localhost:5000").replace(/\/$/, "");

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (props.flippable) {
            setFlipped(prev => !prev);
        }
        if (props.handleClick) props.handleClick(event);
    };

    return (
        <div className={`${props.className ?? 'w-full'}`}>
            <div
                onClick={handleClick}
                className={`relative rounded-xl shadow-lg overflow-hidden cursor-pointer transition duration-300 ${!isOwned ? "opacity-50 grayscale" : "opacity-100"}`}
                style={{ perspective: 1000 }}
            >
                <div style={{ transformStyle: 'preserve-3d', transition: 'transform 0.6s', transform: `rotateY(${flipped ? 180 : 0}deg)` }}>

                    <div style={{ backfaceVisibility: 'hidden' }} className={`relative flex flex-col items-center h-full min-h-0 rounded-xl overflow-hidden bg-gradient-to-b ${getRarityGradient(props.card.rarityId, props.quantity)} ${props.isLarge ? 'pt-28' : 'pt-16'} p-3`}>

                        {!isOwned && (
                            <div className="absolute inset-0 bg-black/40 pointer-events-none z-10"></div>
                        )}

                        <div className="absolute top-3 left-3 right-3 z-30">
                            <div className={`bg-black/50 backdrop-blur-sm text-white font-bold ${props.isLarge ? 'text-4xl px-6 py-3' : 'text-2xl px-5 py-2'} rounded-md text-center truncate leading-tight`}>
                                {props.card.name}
                            </div>


                            <div className="mt-2 grid grid-cols-3 items-center gap-2">
                                <div />
                                <div className="flex justify-center">
                                    <span className={`inline-block bg-gray-900/70 text-gray-100 italic ${props.isLarge ? 'text-lg px-4 py-1 rounded-md' : 'text-base px-3 py-1 rounded-md'}`}>{props.card.tribe?.name || "No Tribe"}</span>
                                </div>
                                <div className="flex justify-end">
                                    <div className={`inline-flex items-center justify-center bg-black/75 text-white font-semibold ${props.isLarge ? 'text-lg px-4 py-1 rounded-md' : 'text-sm px-3 py-1 rounded-md'}`}>{`#${props.card.id}`}</div>
                                </div>
                            </div>
                        </div>

                        <div className={`w-full rounded-md overflow-hidden z-20 ${props.isLarge ? 'mt-20' : 'mt-14'} flex-none`} style={{ aspectRatio: '1024/572', position: 'relative', height: props.compact ? '45%' : undefined, maxHeight: props.compact ? '55%' : undefined }}>
                            {props.customImage ? (
                                props.customImage
                            ) : (
                                <ImagePathBuilder
                                    path={props.card.imagePath}
                                    alt={props.card.name}
                                    fit={props.isLarge ? 'fill' : 'cover'}
                                    className={`w-full h-full object-center`}
                                />
                            )}
                        </div>

                        <div className="mt-2 z-20 text-center w-full flex flex-col flex-1 min-h-0">
                            <div className={`inline-block bg-gray-900/70 ${props.isLarge ? 'text-lg px-4 py-2 rounded-md' : 'text-base px-3 py-1 rounded-md'} font-semibold text-gray-100`}>
                                {props.card.rarityId === 0 && <span className="text-gray-200">No rarity</span>}
                                {props.card.rarityId === 1 && <span className="text-green-300">Common</span>}
                                {props.card.rarityId === 2 && <span className="text-sky-300">Rare</span>}
                                {props.card.rarityId === 3 && <span className="text-purple-200">Epic</span>}
                                {props.card.rarityId === 4 && <span className="text-yellow-200">Legendary</span>}
                                {props.card.rarityId === 5 && <span className="text-pink-200">Exalted</span>}
                            </div>

                            <div className="w-full mt-3 z-20 flex-none">
                                <div
                                    ref={descRef}
                                    className={`bg-gray-900/70 text-gray-100 ${props.isLarge ? 'p-6' : 'p-5'} rounded-md w-full text-center whitespace-normal break-words`}
                                    title={props.card.description}
                                    style={{ height: props.compact ? (props.isLarge ? '5rem' : '5rem') : (props.isLarge ? '8rem' : '8rem'), overflow: 'hidden', fontSize: descFontSize + 'px' }}
                                >
                                    <DescriptionParser text={(props.quantity === 0 && !props.isLarge) ? props.card.description : props.card.description} isLarge={props.isLarge} keywords={props.keywords} />
                                </div>
                            </div>

                            <div className="mt-auto z-20 w-full flex flex-col items-center justify-center text-center gap-1">
                                <div className={`mt-2 text-white font-bold ${props.isLarge ? 'text-2xl' : 'text-lg'} `}>
                                    <div className={`mt-2 text-white font-bold ${props.isLarge ? 'text-3xl' : 'text-2xl'} `}>
                                        <span className="font-normal">Mana: </span>{props.card.manaCost}
                                    </div>

                                    <div className={`text-white font-bold ${props.isLarge ? 'text-3xl' : 'text-2xl'} mt-1 `}>
                                        <span className="font-normal">Attack: </span>{props.card.attack} <span className="font-normal">/ Health: </span>{props.card.health}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }} className="absolute inset-0">
                        <div className="w-full h-full rounded-xl overflow-hidden">
                            {(() => {
                                const raw = (props.card.cardPack?.imagePathBack ?? props.card.cardPack?.ImagePathBack ?? props.card.cardPack?.ImagePath ?? "").toString().trim();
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
                                    <img src={src} alt={props.card.cardPack?.name ?? "card back"} className="w-full h-full object-cover rounded-xl" draggable={false} onError={(e: any) => { e.currentTarget.onerror = null; e.currentTarget.src = `${backendBase}/Images/CardBackCovers/placeholderCard.jpg`; }} />
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
