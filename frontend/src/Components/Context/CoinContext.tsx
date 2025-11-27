import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { CoinManager } from '../../Services/CoinManager';
import { coinServiceInstance } from '../../Services/coinService';
import { CoinState } from '../../Components/Types/coin.types';
import { useAuth } from '../../Components/Context/AuthContext';
import { CoinContextValue } from '../../Components/Types/coin.types';

const CoinContext = createContext<CoinContextValue | undefined>(undefined);

export const CoinProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isAuthenticated, user } = useAuth();
    const [coinState, setCoinState] = useState<CoinState>({
        totalCoins: 0,
        pendingCoins: 0,
        displayCoins: 0,
        lastSyncTime: Date.now(),
        isSyncing: false,
        nextSyncTime: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    const coinManagerRef = useRef<CoinManager | null>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            coinManagerRef.current = null;
            setIsLoading(false);
            return;
        }

        let mounted = true;

        const initialize = async () => {
            try {
                const { totalCoins } = await coinServiceInstance.getCoins();

                if (!mounted) return;

                coinManagerRef.current = new CoinManager(
                    totalCoins,
                    (newState) => setCoinState(newState),
                    (request) => coinServiceInstance.syncCoins(request)
                );

                setIsLoading(false);
            } catch (error) {
                console.error('Failed to initialize coins:', error);
                setIsLoading(false);
            }
        };

        initialize();

        return () => {
            mounted = false;
            if (coinManagerRef.current) {
                coinManagerRef.current.destroy();
                coinManagerRef.current = null;
            }
        };
    }, [isAuthenticated]);

    const earnCoins = (amount?: number) => {
        const defaultAmount = amount !== undefined ? amount : (user?.goldPerClick ?? 1);
        coinManagerRef.current?.earnCoins(defaultAmount);
    };

    const forceSync = async () => {

        if (coinManagerRef.current) {
            try {
                await coinManagerRef.current.forceSync();
            } catch (e) {
                console.error('CoinManager.forceSync failed', e);
            }
        }


        try {
            const server = await coinServiceInstance.getCoins();

            if (coinManagerRef.current && typeof coinManagerRef.current.applyServerTotals === 'function') {
                try {
                    coinManagerRef.current.applyServerTotals(server.totalCoins);
                } catch (err) {

                    console.error('applyServerTotals failed', err);
                }
            }

            setCoinState(prev => ({
                ...prev,
                totalCoins: server.totalCoins,
                displayCoins: server.totalCoins + prev.pendingCoins,
                isSyncing: false,
                lastSyncTime: Date.now()
            }));
        } catch (err) {
            console.error('Failed to refresh coins from server', err);
        }
    };

    return (
        <CoinContext.Provider value={{ coinState, earnCoins, forceSync, isLoading }}>
            {children}
        </CoinContext.Provider>
    );
};

export const useCoins = () => {
    const context = useContext(CoinContext);
    if (!context) {
        throw new Error('useCoins must be used within CoinProvider');
    }
    return context;
};