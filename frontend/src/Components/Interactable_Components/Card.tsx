import { Card } from "../Types/card.types";

type CardProps = {
    card: Card;
    handleClick?: (event: React.MouseEvent<HTMLDivElement>) => void | Promise<void>;
    quantity?: number;
    className?: string;
    isLarge?: boolean;
};

const getImagePath = ({ imagePath }: { imagePath: string }) => {
    const fallback = "http://localhost:5000/Images/CardsSplashArt/placeholder.jpg";
    if (!imagePath || imagePath.trim() === "") return fallback;
    return `http://localhost:5000/Images/CardsSplashArt/${imagePath}`;
};

const getRarityGradient = (rarityId: number, quantity?: number): string => {
    if (quantity === 0) return "from-gray-700 to-gray-900";
    switch (rarityId) {
        case 1: return "from-gray-700 to-gray-900";
        case 2: return "from-green-700 to-gray-900";
        case 3: return "from-purple-700 to-gray-900";
        case 4: return "from-yellow-700 to-gray-900";
        case 5: return "from-pink-600 to-gray-900";
        default: return "from-gray-800 to-gray-900";
    }
};

export const CardVisual = (props: CardProps) => {
    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (props.handleClick) props.handleClick(event);
    };

    const isOwned = props.quantity !== undefined && props.quantity > 0;

    return (
        <div
            onClick={handleClick}
            className={`relative flex flex-col items-center ${props.className ?? 'w-full'} rounded-xl shadow-lg overflow-hidden 
                        bg-gradient-to-b ${getRarityGradient(props.card.rarityId, props.quantity)} 
                        p-3 cursor-pointer transition duration-300 
                        ${!isOwned ? "opacity-50 grayscale" : "opacity-100"}`}
        >
            {!isOwned && (
                <div className="absolute inset-0 bg-black/40 pointer-events-none z-10"></div>
            )}

            <div className="absolute top-3 left-3 right-3 z-30">
                <div className={`bg-black/50 backdrop-blur-sm text-white font-bold ${props.isLarge ? 'text-2xl px-4 py-2' : 'text-lg px-3 py-1'} rounded-md text-center truncate leading-tight`}>
                    {props.card.name}
                </div>
            </div>

            <div className="w-full rounded-md overflow-hidden z-20 mt-10" style={{ aspectRatio: '1024/572' }}>
                <img
                    src={getImagePath({ imagePath: props.card.imagePath })}
                    alt={props.card.name}
                    className={`w-full h-full ${props.isLarge ? 'object-contain' : 'object-cover'} object-center`}
                    onError={(e) => {
                        e.currentTarget.src = "http://localhost:5000/Images/CardsSplashArt/placeholder.jpg";
                    }}
                />
            </div>

            <div className={`mt-2 text-white font-semibold ${props.isLarge ? 'text-base' : 'text-sm'} z-20`}>
                {props.card.rarityId === 1 && <span className="text-gray-200">Common</span>}
                {props.card.rarityId === 2 && <span className="text-green-200">Rare</span>}
                {props.card.rarityId === 3 && <span className="text-purple-200">Epic</span>}
                {props.card.rarityId === 4 && <span className="text-yellow-200">Legendary</span>}
                {props.card.rarityId === 5 && <span className="text-pink-200">Exalted</span>}
            </div>

            <div className="w-full mt-2 z-20">
                <div
                    className={`bg-gray-900/70 text-gray-200 ${props.isLarge ? 'text-lg p-4 min-h-[5rem] max-h-[12rem]' : 'text-sm p-2 min-h-[3.5rem] max-h-[7.5rem]'} rounded-md w-full text-left overflow-auto whitespace-normal break-words`}
                    title={props.card.description}
                >
                    {(props.quantity === 0 && !props.isLarge) ? "???" : props.card.description}
                </div>

            </div>

            <div className={`mt-2 text-white font-bold ${props.isLarge ? 'text-2xl' : 'text-lg'} z-20`}>
                💧 {props.card.manaCost}
            </div>

            <div className={`text-white font-bold ${props.isLarge ? 'text-2xl' : 'text-lg'} mt-1 z-20`}>
                {props.card.attack} / {props.card.health}
            </div>
            <div className={`text-white italic ${props.isLarge ? 'text-base' : 'text-sm'} mt-1 z-20`}>
                {props.card.tribe?.name || "No Tribe"}
            </div>
        </div>
    );
};
