import React, { useState, useEffect, useRef } from 'react'
import { useStats } from '../Context/StatContext'
import { UpgradeShop } from './UpgradeShop'
import { My_button } from '../Interactable_Components/Button';
import { useAuth } from '../Context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Clicker() {
    const [showShop, setShowShop] = useState(false)
    const [clickCounter, setClickCounter] = useState(0)
    const CLICK_THRESHOLD = 50
    const COOLDOWN_SECONDS = 180
    const { statState, statDisplay, overlay, incrementCoins, incrementProgress, flushLocalOverlay, discardPendingCoins, resetProgressToZero, secondsLeft, isProgressLocked, isLockoutActive, lockoutSeconds, startLockout } = useStats()
    const auth = useAuth();
    const navigate = useNavigate();

    const clickTimestampsRef = useRef<number[]>([])

    useEffect(() => {
        return () => {
            clickTimestampsRef.current = []
        }
    }, [])

    const clickGold = () => {
        if (!auth.isAuthenticated) {
            navigate('/auth/register');
            return;
        }
        if (isLockoutActive) return;
        incrementCoins(statDisplay.goldPerClick ?? 1);
        const now = Date.now()
        const windowStart = now - 1000
        const arr = (clickTimestampsRef.current || []).filter(ts => ts > windowStart)
        arr.push(now)
        clickTimestampsRef.current = arr
        setClickCounter(arr.length)
        if (arr.length > CLICK_THRESHOLD && !isLockoutActive) {
            try { discardPendingCoins(); } catch { }
            try { resetProgressToZero(); } catch { }
            try { startLockout(COOLDOWN_SECONDS); } catch { }
            clickTimestampsRef.current = []
            setClickCounter(0)
        }
    }

    const clickProgress = () => {
        if (!auth.isAuthenticated) {
            navigate('/auth/register');
            return;
        }
        if (isProgressLocked) return;
        if (isLockoutActive) return;
        incrementProgress(statDisplay.progressPerClick ?? 1);
        const now = Date.now()
        const windowStart = now - 1000
        const arr = (clickTimestampsRef.current || []).filter(ts => ts > windowStart)
        arr.push(now)
        clickTimestampsRef.current = arr
        setClickCounter(arr.length)
        if (arr.length > CLICK_THRESHOLD && !isLockoutActive) {
            try { discardPendingCoins(); } catch { }
            try { resetProgressToZero(); } catch { }
            try { startLockout(COOLDOWN_SECONDS); } catch { }
            clickTimestampsRef.current = []
            setClickCounter(0)
        }
    }

    return (
        <div className={`clicker-root`} style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
            {isLockoutActive && (
                <div className="cooldown-banner mb-4 p-3 rounded border" style={{ backgroundColor: 'var(--destructive)', color: 'white', borderColor: 'var(--destructive)' }}>
                    <strong>Cooldown active:</strong> Too many clicks — inputs disabled for {lockoutSeconds}s
                </div>
            )}

            <div className="w-full flex gap-8 px-4" style={{ maxWidth: '1400px' }}>
                <div className="flex-1 panel p-6 rounded-lg flex flex-col items-center" style={{ borderColor: 'var(--border)', borderWidth: '2px' }}>
                    <p className="text-center mb-4" style={{ color: 'var(--muted-foreground)' }}>
                        Click to earn gold coins! Gold is temporary until saved.
                    </p>

                    <div className="text-center mb-4">
                        <div className="text-5xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                            {statState.totalCoins.toLocaleString()}
                        </div>
                        <div style={{ minHeight: '60px' }}>
                            {overlay.pendingCoins > 0 ? (
                                <>
                                    <div className="text-xl mt-2" style={{ color: 'var(--primary)' }}>
                                        + {overlay.pendingCoins.toLocaleString()} (pending)
                                    </div>
                                    {secondsLeft > 0 && (
                                        <div className="muted-progress-text mt-1">Auto-save in: {secondsLeft}s</div>
                                    )}
                                </>
                            ) : (
                                <div className="text-xl mt-2" style={{ color: 'var(--muted-foreground)', opacity: 0.5 }}>

                                </div>
                            )}
                        </div>
                        <div className="muted-progress-text mt-2">+{statDisplay.goldPerClick ?? 1} gold per click</div>
                    </div>

                    <div className="flex justify-center">
                        <img
                            src={overlay.pendingCoins > 0 ? "/Images/UI/Coin_pending.jpg" : "/Images/UI/Coin.jpg"}
                            alt={isLockoutActive ? `Cooldown (${lockoutSeconds}s)` : 'Click to earn gold'}
                            role="button"
                            tabIndex={isLockoutActive ? -1 : 0}
                            aria-disabled={isLockoutActive}
                            onClick={() => { if (!isLockoutActive) clickGold(); }}
                            onKeyDown={(e) => { if (!isLockoutActive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); clickGold(); } }}
                            title={isLockoutActive ? `Cooldown (${lockoutSeconds}s)` : 'Click me!'}
                            style={{ width: '400px', height: '400px', objectFit: 'cover', cursor: isLockoutActive ? 'not-allowed' : 'pointer', opacity: isLockoutActive ? 0.5 : 1, borderRadius: '12px' }}
                        />
                    </div>
                </div>

                <div className="flex-1 panel p-6 rounded-lg flex flex-col items-center" style={{ borderColor: 'var(--border)', borderWidth: '2px' }}>
                    <p className="text-center mb-4" style={{ color: 'var(--muted-foreground)' }}>
                        Fill the progress bar to 100% and unlock a random card pack!
                    </p>

                    <div className="text-center mb-4 w-full">
                        <div className="text-4xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
                            {Math.floor(statDisplay.currentProgress)}%
                        </div>
                        <div className="progress-container mx-auto" style={{ backgroundColor: 'var(--muted)' }}>
                            <div className="progress-fill" style={{ width: `${statDisplay.currentProgress}%` }} />
                        </div>
                        <div className="muted-progress-text mt-2">+{statDisplay.progressPerClick ?? statState.progressPerClick}% per click</div>
                    </div>

                    <div className="flex justify-center">
                        <img
                            src="/Images/UI/Chest_closed.png"
                            alt={isLockoutActive ? `Cooldown (${lockoutSeconds}s)` : 'Click to progress'}
                            role="button"
                            tabIndex={isLockoutActive ? -1 : 0}
                            aria-disabled={isLockoutActive}
                            onClick={() => { if (!isLockoutActive) clickProgress(); }}
                            onKeyDown={(e) => { if (!isLockoutActive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); clickProgress(); } }}
                            title={isLockoutActive ? `Cooldown (${lockoutSeconds}s)` : 'Click me!'}
                            style={{ width: '400px', height: '400px', objectFit: 'contain', cursor: isLockoutActive ? 'not-allowed' : 'pointer', opacity: isLockoutActive ? 0.5 : 1 }}
                        />
                    </div>
                </div>
            </div>
            <div className="w-full flex justify-center mt-4">
                <My_button label={showShop ? 'Close Upgrade Shop' : 'Open Upgrade Shop'} handleClick={() => setShowShop(v => !v)} disabled={isLockoutActive} />
            </div>
            {showShop && <div className="mt-4 p-4 rounded border w-full max-w-5xl"><UpgradeShop /></div>}
        </div>
    )
}