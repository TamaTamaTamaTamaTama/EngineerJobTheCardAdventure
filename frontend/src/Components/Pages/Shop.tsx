import { My_button } from "../Interactable_Components/Button";
import { useCoins } from '../Context/CoinContext';
import { useEffect } from "react";


export default function Shop() {
    const { coinState, earnCoins, forceSync, isLoading } = useCoins();

    useEffect(() => {
        const syncOnEnter = async () => {
            if (coinState.pendingCoins > 0) {
                await forceSync();
            }
        };

        syncOnEnter();
    }, []);

    return (
        <div className="flex flex-col gap-4 p-4 border-2">
            <p>Available coins to spend: {coinState.totalCoins}</p>
        </div>
    )
}