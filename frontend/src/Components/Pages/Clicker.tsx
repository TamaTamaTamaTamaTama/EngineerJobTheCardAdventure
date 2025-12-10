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
        <div className={`clicker-root`} style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)', justifyContent: showShop ? 'flex-start' : 'center', minHeight: showShop ? 'auto' : '100vh' }}>
            {isLockoutActive && (
                <div className="cooldown-banner mb-4 p-3 rounded border" style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)' }}>
                    <strong>Cooldown active:</strong> Too many clicks — inputs disabled for {lockoutSeconds}s
                </div>
            )}
            <div className={`clicker-grid`} style={{ marginBottom: showShop ? '1rem' : '2rem' }}>
                <div>
                    <h1 className="big-number">
                        {statState.totalCoins.toLocaleString()}
                        {overlay.pendingCoins > 0 && (
                            <span className="text-2xl font-medium"> + {overlay.pendingCoins.toLocaleString()} (pending)</span>
                        )}
                        {overlay.pendingCoins > 0 && secondsLeft > 0 && (
                            <div className="muted-progress-text">Auto-save in: {secondsLeft}s</div>
                        )}
                    </h1>
                    <My_button label={isLockoutActive ? `Cooldown (${lockoutSeconds}s)` : 'Click me!'} handleClick={clickGold} disabled={isLockoutActive} />
                    {overlay.pendingCoins > 0 && (
                        <button className="ml-3 btn-secondary" onMouseDown={() => void flushLocalOverlay(true)}>Save pending</button>
                    )}
                </div>
                <div>
                    <div className="mb-4">
                        <h1 className="text-4xl font-bold mb-4">When you reach 100% you will unlock a random CardPack!</h1>
                        <div className="text-6xl font-bold mb-4">{Math.floor(statDisplay.currentProgress)}%</div>
                        <div className="muted-progress-text mb-2">Progress per click: {statDisplay.progressPerClick ?? statState.progressPerClick}%</div>
                        <div className="progress-container" style={{ backgroundColor: 'var(--muted)' }}>
                            <div className="progress-fill" style={{ width: `${statDisplay.currentProgress}%` }} />
                        </div>
                    </div>
                    <My_button label={isProgressLocked ? 'Locked — awaiting award' : isLockoutActive ? `Cooldown (${lockoutSeconds}s)` : 'Click me!'} handleClick={clickProgress} disabled={isProgressLocked || isLockoutActive} />
                </div>
            </div>
            <div className="w-full flex justify-center mt-4">
                <My_button label={showShop ? 'Close Upgrade Shop' : 'Open Upgrade Shop'} handleClick={() => setShowShop(v => !v)} disabled={isLockoutActive} />
            </div>
            {showShop && <div className="mt-4 p-4 rounded border w-full max-w-5xl"><UpgradeShop /></div>}
        </div>
    )
}