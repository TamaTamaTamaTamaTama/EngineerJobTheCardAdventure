import { Card } from "../Types/card.types";

const getImagePath = ({ imagePath }: { imagePath: string }) => {
    const fallback = "http://localhost:5000/Images/CardsSplashArt/placeholder.jpg";
    if (!imagePath || imagePath.trim() === "") return fallback;
    return `http://localhost:5000/Images/CardsSplashArt/${imagePath}`;
};

const getRarityGradient = (rarityId: number): string => {
    switch (rarityId) {
        case 1: return "from-gray-700 to-gray-900"; // Common
        case 2: return "from-green-700 to-gray-900"; // Rare
        case 3: return "from-purple-700 to-gray-900"; // Epic
        case 4: return "from-yellow-700 to-gray-900"; // Legendary
        case 5: return "from-pink-600 to-gray-900"; // Exalted
        default: return "from-gray-800 to-gray-900";
    }
};

export const CardVisual = ({ card }: { card: Card }) => {
    return (
        <div
            className={`relative flex flex-col items-center w-56 h-[26rem] rounded-xl shadow-lg overflow-hidden bg-gradient-to-b ${getRarityGradient(card.rarityId)} p-3`}
        >

            <div className="text-center text-white font-bold text-lg mb-2 leading-[2.5] truncate w-full px-1">
                {card.name}
            </div>

            <div className="w-full h-2/3 rounded-md overflow-hidden">
                <img
                    src={getImagePath({ imagePath: card.imagePath })}
                    alt={card.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.currentTarget.src = "http://localhost:5000/Images/CardsSplashArt/placeholder.jpg";
                    }}
                />
            </div>


            <div className="mt-2 text-white font-semibold text-sm">
                {card.rarityId === 1 && <span className="text-gray-200">Common</span>}
                {card.rarityId === 2 && <span className="text-green-200">Rare</span>}
                {card.rarityId === 3 && <span className="text-purple-200">Epic</span>}
                {card.rarityId === 4 && <span className="text-yellow-200">Legendary</span>}
                {card.rarityId === 5 && <span className="text-pink-200">Exalted</span>}
            </div>


            <div className="bg-gray-900/50 text-gray-200 text-sm italic rounded-md p-2 mt-1 w-full text-center h-[3.5rem] overflow-hidden">
                {card.description}
            </div>


            <div className="mt-2 text-white font-bold text-lg">
                💧 {card.manaCost}
            </div>


            <div className="text-white font-bold text-lg mt-1">
                {card.attack} / {card.health}
            </div>
        </div>
    );
};

export const CardGrid = ({ cards }: { cards: Card[] }) => {
    return (
        <div className="flex flex-wrap gap-4">
            {cards.map((card) => (
                <CardVisual key={card.id} card={card} />
            ))}
        </div>
    );
};
