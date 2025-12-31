import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { StatState } from '../Types/stat.types';
import { statServiceInstance } from '../../Services/statService';
import { CardPack } from '../Types/cardpack.types';
import AwardModal from '../Interactable_Components/AwardModal';

type OverlayState = {
    pendingCoins: number;
    pendingProgress: number;
    pendingPremium: number;
    updatedAt?: number;
};

type StatContextValue = {
    statState: StatState;
    statDisplay: StatState;
    overlay: OverlayState;
    secondsLeft: number;
    isLoading: boolean;
    reload: () => Promise<void>;
    incrementCoins: (amount?: number) => void;
    incrementProgress: (amount?: number) => void;
    resetLocalOverlay: () => void;
    discardPendingCoins: () => void;
    resetProgressToZero: () => void;
    isLockoutActive: boolean;
    lockoutSeconds: number;
    startLockout: (seconds: number) => void;
    flushLocalOverlay: (force?: boolean) => Promise<void>;
    isProgressLocked: boolean;
    resetToDefaults: () => void;
};

const STORAGE_KEY = 'statOverlay_v1';

const defaultState: StatState = {
    totalCoins: 0,
    premiumCurrency: 0,
    goldPerClick: 1,
    progressPerClick: 1,
    currentProgress: 0,
};

const defaultOverlay: OverlayState = { pendingCoins: 0, pendingProgress: 0, pendingPremium: 0, updatedAt: undefined };

const StatContext = createContext<StatContextValue>({
    statState: defaultState,
    statDisplay: defaultState,
    overlay: defaultOverlay,
    secondsLeft: 0,
    isLoading: false,
    reload: async () => { },
    incrementCoins: () => { },
    incrementProgress: () => { },
    resetLocalOverlay: () => { },
    discardPendingCoins: () => { },
    resetProgressToZero: () => { },
    isLockoutActive: false,
    lockoutSeconds: 0,
    startLockout: () => { },
    flushLocalOverlay: async () => { },
    isProgressLocked: false,
    resetToDefaults: () => { },
});

export const StatProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
    const [statState, setStatState] = useState<StatState>(defaultState);
    const [overlay, setOverlay] = useState<OverlayState>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultOverlay;
            return JSON.parse(raw) as OverlayState;
        } catch (e) {
            return defaultOverlay;
        }
    });
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [awardedPack, setAwardedPack] = useState<CardPack | null>(null);
    const flushTimerRef = useRef<number | null>(null);
    const isFlushingRef = useRef(false);
    const flushDeadlineRef = useRef<number | null>(null);
    const countdownIntervalRef = useRef<number | null>(null);
    const [secondsLeft, setSecondsLeft] = useState<number>(0);
    const [isLockoutActive, setIsLockoutActive] = useState<boolean>(false);
    const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
    const lockoutIntervalRef = useRef<number | null>(null);

    const saveOverlayToStorage = (o: OverlayState) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(o));
        } catch (e) {
        }
    };

    const clearFlushTimer = () => {
        if (flushTimerRef.current) {
            window.clearTimeout(flushTimerRef.current as number);
            flushTimerRef.current = null;
        }
        if (countdownIntervalRef.current) {
            window.clearInterval(countdownIntervalRef.current as number);
            countdownIntervalRef.current = null;
        }
    };

    const scheduleAutoFlush = () => {
        clearFlushTimer();
        const deadline = Date.now() + 30_000;
        flushDeadlineRef.current = deadline;
        setSecondsLeft(30);

        if (countdownIntervalRef.current) {
            window.clearInterval(countdownIntervalRef.current as number);
            countdownIntervalRef.current = null;
        }
        countdownIntervalRef.current = window.setInterval(() => {
            const dl = flushDeadlineRef.current;
            if (!dl) {
                setSecondsLeft(0);
                if (countdownIntervalRef.current) {
                    window.clearInterval(countdownIntervalRef.current as number);
                    countdownIntervalRef.current = null;
                }
                return;
            }
            const secs = Math.max(0, Math.ceil((dl - Date.now()) / 1000));
            setSecondsLeft(secs);
            if (secs <= 0) {
                if (countdownIntervalRef.current) {
                    window.clearInterval(countdownIntervalRef.current as number);
                    countdownIntervalRef.current = null;
                }
            }
        }, 500);

        flushTimerRef.current = window.setTimeout(() => {
            flushDeadlineRef.current = null;
            setSecondsLeft(0);
            void flushLocalOverlay();
        }, 30_000);
    };

    const load = async () => {
        setIsLoading(true);
        try {
            const totals = await statServiceInstance.getStats();

            setStatState((prev) => ({
                ...prev,
                totalCoins: totals.totalCoins ?? 0,
                premiumCurrency: totals.premiumCurrency ?? 0,
                goldPerClick: totals.goldPerClick ?? prev.goldPerClick,
                progressPerClick: totals.progressPerClick ?? prev.progressPerClick,
                currentProgress: totals.currentProgress ?? 0,
                lastServerSync: totals.serverTime ?? Date.now(),
            }));
        } catch (e) {
            console.error('Failed to load stat totals', e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void load();
    }, []);


    React.useEffect(() => {
        const handler = () => {
            void load();
        };
        window.addEventListener('stat:reload', handler as EventListener);
        return () => window.removeEventListener('stat:reload', handler as EventListener);
    }, [load]);


    useEffect(() => {
        saveOverlayToStorage(overlay);

        if ((overlay.pendingCoins ?? 0) > 0 || (overlay.pendingProgress ?? 0) > 0) {
            scheduleAutoFlush();
        } else {
            clearFlushTimer();
        }
    }, [overlay]);

    const statDisplay: StatState = {
        ...statState,
        totalCoins: statState.totalCoins + (overlay.pendingCoins ?? 0),
        premiumCurrency: statState.premiumCurrency + (overlay.pendingPremium ?? 0),
        currentProgress: Math.min(100, statState.currentProgress + (overlay.pendingProgress ?? 0)),
    };

    const isProgressLocked = statDisplay.currentProgress >= 100;

    const resetLocalOverlay = useCallback(() => {
        setOverlay(defaultOverlay);
        try { localStorage.removeItem(STORAGE_KEY); } catch { }
        clearFlushTimer();
        flushDeadlineRef.current = null;
        setSecondsLeft(0);
    }, []);

    const discardPendingCoins = useCallback(() => {
        setOverlay((prev) => ({ ...prev, pendingCoins: 0, updatedAt: Date.now() }));
    }, []);

    const resetProgressToZero = useCallback(() => {
        setStatState((prev) => ({ ...prev, currentProgress: 0 }));
        setOverlay((prev) => ({ ...prev, pendingProgress: 0, updatedAt: Date.now() }));
        clearFlushTimer();
        flushDeadlineRef.current = null;
        setSecondsLeft(0);
    }, []);

    const startLockout = useCallback((seconds: number) => {
        if (lockoutIntervalRef.current) {
            window.clearInterval(lockoutIntervalRef.current as number);
            lockoutIntervalRef.current = null;
        }
        setIsLockoutActive(true);
        setLockoutSeconds(seconds);
        lockoutIntervalRef.current = window.setInterval(() => {
            setLockoutSeconds(prev => {
                if (prev <= 1) {
                    if (lockoutIntervalRef.current) {
                        window.clearInterval(lockoutIntervalRef.current as number);
                        lockoutIntervalRef.current = null;
                    }
                    setIsLockoutActive(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }, []);

    useEffect(() => {
        return () => {
            if (lockoutIntervalRef.current) {
                window.clearInterval(lockoutIntervalRef.current as number);
                lockoutIntervalRef.current = null;
            }
        };
    }, []);

    const resetToDefaults = useCallback(() => {
        setOverlay(defaultOverlay);
        try { localStorage.removeItem(STORAGE_KEY); } catch { }
        clearFlushTimer();
        flushDeadlineRef.current = null;
        setSecondsLeft(0);
        setStatState({
            ...defaultState,
            lastServerSync: undefined,
        });
    }, []);

    React.useEffect(() => {
        const handler = () => resetToDefaults();
        window.addEventListener('stat:resetToDefaults', handler as EventListener);
        return () => window.removeEventListener('stat:resetToDefaults', handler as EventListener);
    }, [resetToDefaults]);

    const closeAwardModal = useCallback(() => {
        setAwardedPack(null);
        void load();
        setOverlay(defaultOverlay);
        try { localStorage.removeItem(STORAGE_KEY); } catch { }
        clearFlushTimer();
        flushDeadlineRef.current = null;
        setSecondsLeft(0);
    }, []);

    const flushLocalOverlay = useCallback(async (force = false) => {
        if (isFlushingRef.current) return;
        const pending = { pendingCoins: overlay.pendingCoins ?? 0, pendingProgress: overlay.pendingProgress ?? 0, pendingPremium: overlay.pendingPremium ?? 0 };
        if (!force && pending.pendingCoins === 0 && pending.pendingProgress === 0 && pending.pendingPremium === 0) return;

        if (pending.pendingCoins === 0 && pending.pendingProgress === 0 && !force) return;

        try {
            isFlushingRef.current = true;
            const resp = await statServiceInstance.commitOverlay(pending);

            if (resp && typeof resp.totalCoins !== 'undefined') {
                setStatState((prev) => ({
                    ...prev,
                    totalCoins: resp.totalCoins,
                    premiumCurrency: resp.premiumCurrency ?? prev.premiumCurrency,
                    currentProgress: resp.currentProgress ?? prev.currentProgress,
                    lastServerSync: resp.serverTime ?? Date.now(),
                }));
                if (resp.awardedPack) {
                    const inner = (resp.awardedPack.awardedPack ?? resp.awardedPack.AwardedPack ?? resp.awardedPack) as any;
                    if (inner && typeof inner === 'object') {
                        setAwardedPack(inner as CardPack);
                        setOverlay(defaultOverlay);
                        try { localStorage.removeItem(STORAGE_KEY); } catch { }
                        clearFlushTimer();
                        flushDeadlineRef.current = null;
                        setSecondsLeft(0);
                    }
                }
            } else {

                await load();
            }

            setOverlay(defaultOverlay);
            try { localStorage.removeItem(STORAGE_KEY); } catch { }
            clearFlushTimer();
            flushDeadlineRef.current = null;
            setSecondsLeft(0);
        } catch (e) {
            console.warn('Failed to flush overlay, will keep it locally', e);
        } finally {
            isFlushingRef.current = false;
        }
    }, [overlay]);

    const commitProgressImmediately = useCallback(async (progressToCommit: number) => {
        if (progressToCommit <= 0) return;
        try {

            if (isFlushingRef.current) return;
            isFlushingRef.current = true;

            setOverlay((prev) => ({ ...prev, pendingProgress: Math.max(0, (prev.pendingProgress || 0) - progressToCommit), updatedAt: Date.now() }));

            clearFlushTimer();

            const resp = await statServiceInstance.commitOverlay({ pendingProgress: progressToCommit });

            if (resp && typeof resp.totalCoins !== 'undefined') {
                setStatState((prev) => ({
                    ...prev,
                    totalCoins: resp.totalCoins,
                    premiumCurrency: resp.premiumCurrency ?? prev.premiumCurrency,
                    currentProgress: resp.currentProgress ?? prev.currentProgress,
                    lastServerSync: resp.serverTime ?? Date.now(),
                }));
                if (resp.awardedPack) {
                    const inner = (resp.awardedPack.awardedPack ?? resp.awardedPack.AwardedPack ?? resp.awardedPack) as any;
                    if (inner && typeof inner === 'object') {
                        setAwardedPack(inner as CardPack);
                        setOverlay(defaultOverlay);
                        try { localStorage.removeItem(STORAGE_KEY); } catch { }
                        clearFlushTimer();
                        flushDeadlineRef.current = null;
                        setSecondsLeft(0);
                    }
                }
            } else {
                await load();
            }
        } catch (e) {
            console.warn('Failed to commit progress immediately', e);
            setOverlay((prev) => ({ ...prev, pendingProgress: (prev.pendingProgress || 0) + progressToCommit, updatedAt: Date.now() }));
        } finally {
            isFlushingRef.current = false;
        }
    }, [load]);

    const incrementCoins = useCallback((amount = 1) => {
        setOverlay((prev) => {
            const next = { ...prev, pendingCoins: (prev.pendingCoins || 0) + amount, updatedAt: Date.now() };
            return next;
        });
    }, []);

    const incrementProgress = useCallback((amount = 1) => {
        if (isProgressLocked) return;

        setOverlay((prev) => {
            const nextPending = (prev.pendingProgress || 0) + amount;
            const combined = statState.currentProgress + nextPending;
            const next = { ...prev, pendingProgress: nextPending, updatedAt: Date.now() };
            if (combined >= 100) {
                const toCommit = nextPending;
                void commitProgressImmediately(toCommit);
            }
            return next;
        });
    }, [statState.currentProgress, commitProgressImmediately, isProgressLocked]);

    return (
        <StatContext.Provider value={{ statState, statDisplay, overlay, secondsLeft, isLoading, reload: load, incrementCoins, incrementProgress, resetLocalOverlay, discardPendingCoins, resetProgressToZero, isLockoutActive, lockoutSeconds, startLockout, flushLocalOverlay, isProgressLocked, resetToDefaults }}>
            {children}
            {awardedPack && <AwardModal pack={awardedPack} onClose={closeAwardModal} onGoToInventory={() => { closeAwardModal(); window.location.href = '/pack-inventory'; }} />}
        </StatContext.Provider>
    );
};

export const useStats = () => useContext(StatContext);

export default StatContext;
