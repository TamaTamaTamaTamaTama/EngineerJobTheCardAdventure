import { My_button } from "../Interactable_Components/Button";
import { useCoins } from '../Context/CoinContext';
import { useState, useEffect } from 'react';
import { UpgradeShop } from "./UpgradeShop";

export default function Clicker() {
    const { coinState, earnCoins, forceSync, isLoading } = useCoins();
    const [timeUntilSync, setTimeUntilSync] = useState(0);
    const [UpgradeShopVisibility, setUpgradeShopVisibility] = useState(false);

    useEffect(() => {
        if (coinState.pendingCoins > 0 && !coinState.isSyncing) {
            const updateTimer = () => {
                const timeLeft = Math.max(0, coinState.nextSyncTime - Date.now());
                setTimeUntilSync(timeLeft);
            };

            updateTimer();

            const interval = setInterval(updateTimer, 1000);
            return () => clearInterval(interval);
        }
        else {
            setTimeUntilSync(0);
        }
    }, [coinState.pendingCoins, coinState.nextSyncTime
    ]);



    const handleForcedSync = async () => {
        await forceSync();
    }

    const formatTime = (ms: number) => {
        return Math.ceil(ms / 1000);
    };

    const getProgressPercentage = () => {
        return Math.max(0, Math.min(100, ((30000 - timeUntilSync) / 30000) * 100));
    };



    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div
            className="flex flex-col items-center justify-center min-h-screen p-8"
            style={{
                backgroundColor: 'var(--background)',
                color: 'var(--foreground)'
            }}
        >

            <h1 className="text-6xl font-bold mb-8">
                {coinState.displayCoins.toLocaleString()}
            </h1>

            <My_button
                label="Click me!"
                handleClick={async () => {

                    earnCoins();
                    await new Promise(r => setTimeout(r, 200));
                }}
            />


            {coinState.pendingCoins > 0 && (
                <div
                    className="fixed bottom-24 left-1/2 transform -translate-x-1/2 p-4 rounded-lg shadow-lg text-center border"
                    style={{
                        backgroundColor: 'var(--card)',
                        color: 'var(--card-foreground)',
                        borderColor: 'var(--border)'
                    }}
                >
                    <div className="text-sm mb-2" style={{ color: 'var(--muted-foreground)' }}>
                        <div>{coinState.pendingCoins} coins pending sync{coinState.isSyncing && ' (syncing...)'}</div>

                        {!coinState.isSyncing && timeUntilSync > 0 && (
                            <div className="mb-3">
                                <div className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>
                                    Next auto-sync in: {formatTime(timeUntilSync)}s
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2"
                                    style={{ backgroundColor: 'var(--muted)' }}>
                                    <div
                                        className="h-2.5 rounded-full transition-all duration-1000 ease-linear"
                                        style={{
                                            backgroundColor: 'var(--primary)',
                                            width: `${getProgressPercentage()}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                    <My_button
                        label="Force Sync"
                        handleClick={handleForcedSync}
                    />
                </div>
            )}


            <div
                className="mt-8 p-4 rounded text-sm border"
                style={{
                    backgroundColor: 'var(--muted)',
                    color: 'var(--muted-foreground)',
                    borderColor: 'var(--border)'
                }}
            >
                <p>DEBUG, DELETE LATER</p>
                <p>Synced: {coinState.totalCoins}</p>
                <p>Pending: {coinState.pendingCoins}</p>
                <p>Total: {coinState.displayCoins}</p>
            </div>

            <My_button
                label={UpgradeShopVisibility ? "Close Upgrade Shop" : "Open Upgrade Shop"}
                handleClick={() => {
                    setUpgradeShopVisibility(!UpgradeShopVisibility);
                }}
            />
            {UpgradeShopVisibility && (
                <div>
                    <UpgradeShop />
                </div>
            )}

        </div>
    );
}